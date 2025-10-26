from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from models import db
from models.video import Video
import os

bp = Blueprint('videos', __name__, url_prefix='/api/videos')

def allowed_file(filename, allowed_extensions):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in allowed_extensions

@bp.route('/', methods=['GET'])
def get_videos():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        videos = Video.query.order_by(Video.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'videos': [v.to_dict() for v in videos.items],
            'total': videos.total,
            'pages': videos.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/<int:video_id>', methods=['GET'])
def get_video(video_id):
    try:
        video = Video.query.get(video_id)
        
        if not video:
            return jsonify({'error': 'Video not found'}), 404
        
        # Increment view count
        video.views += 1
        db.session.commit()
        
        return jsonify(video.to_dict()), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
@bp.route('/upload', methods=['POST'])
@jwt_required()
def upload_video():
    try:
        # Get user ID from JWT token (will be string now)
        user_id_str = get_jwt_identity()
        user_id = int(user_id_str)  # Convert back to integer for database
        
        print(f"✅ User authenticated: {user_id}")
        
        # Get JSON data
        data = request.get_json()
        
        if not data:
            print("❌ No data provided")
            return jsonify({'error': 'No data provided'}), 400
        
        title = data.get('title')
        description = data.get('description', '')
        video_url = data.get('video_url')
        thumbnail_url = data.get('thumbnail_url', 'https://via.placeholder.com/320x180?text=Video')
        
        print(f"Title: {title}")
        print(f"Video URL: {video_url}")
        
        # Validation
        if not title:
            print("❌ Error: Title missing")
            return jsonify({'error': 'Title is required'}), 400
        
        if not video_url:
            print("❌ Error: Video URL missing")
            return jsonify({'error': 'Video URL is required'}), 400
        
        # Create video record
        video = Video(
            title=title,
            description=description,
            video_url=video_url,
            thumbnail_url=thumbnail_url,
            user_id=user_id
        )
        
        db.session.add(video)
        db.session.commit()
        
        print(f"✅ Video created with ID: {video.id}")
        
        return jsonify({
            'message': 'Video uploaded successfully',
            'video': video.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Upload Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@bp.route('/<int:video_id>/like', methods=['POST'])
@jwt_required()
def like_video(video_id):
    try:
        video = Video.query.get(video_id)
        
        if not video:
            return jsonify({'error': 'Video not found'}), 404
        
        video.likes += 1
        db.session.commit()
        
        return jsonify({'likes': video.likes}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/<int:video_id>/dislike', methods=['POST'])
@jwt_required()
def dislike_video(video_id):
    try:
        video = Video.query.get(video_id)
        
        if not video:
            return jsonify({'error': 'Video not found'}), 404
        
        video.dislikes += 1
        db.session.commit()
        
        return jsonify({'dislikes': video.dislikes}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
