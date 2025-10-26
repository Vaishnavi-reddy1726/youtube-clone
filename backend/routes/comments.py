from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.comment import Comment
from models.video import Video

bp = Blueprint('comments', __name__, url_prefix='/api/comments')

@bp.route('/video/<int:video_id>', methods=['GET'])
def get_comments(video_id):
    try:
        # Get only top-level comments (no parent)
        comments = Comment.query.filter_by(
            video_id=video_id, 
            parent_id=None
        ).order_by(Comment.created_at.desc()).all()
        
        return jsonify([c.to_dict(include_replies=True) for c in comments]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/video/<int:video_id>', methods=['POST'])
@jwt_required()
def add_comment(video_id):
    try:
        user_id = get_jwt_identity()
        data = request.json
        
        # Check if video exists
        video = Video.query.get(video_id)
        if not video:
            return jsonify({'error': 'Video not found'}), 404
        
        # Create comment
        comment = Comment(
            content=data.get('content'),
            user_id=user_id,
            video_id=video_id,
            parent_id=data.get('parent_id')
        )
        
        db.session.add(comment)
        db.session.commit()
        
        return jsonify({
            'message': 'Comment added successfully',
            'comment': comment.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/<int:comment_id>', methods=['DELETE'])
@jwt_required()
def delete_comment(comment_id):
    try:
        user_id = get_jwt_identity()
        comment = Comment.query.get(comment_id)
        
        if not comment:
            return jsonify({'error': 'Comment not found'}), 404
        
        # Check if user owns the comment
        if comment.user_id != user_id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        db.session.delete(comment)
        db.session.commit()
        
        return jsonify({'message': 'Comment deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
