from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from models import db
from models.user import User
from models.video import Video
from models.comment import Comment
from config import Config

# Import routes
from routes import auth, videos, comments

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Initialize extensions
    db.init_app(app)
    CORS(app)
    JWTManager(app)
    
    # Register blueprints
    app.register_blueprint(auth.bp)
    app.register_blueprint(videos.bp)
    app.register_blueprint(comments.bp)
    
    # Health check endpoint
    @app.route('/api/health')
    def health_check():
        return jsonify({'status': 'healthy', 'message': 'YouTube Clone API is running'}), 200
    
    # Create tables
    with app.app_context():
        db.create_all()
        print("✅ Database tables created successfully!")
    
    return app

if __name__ == '__main__':
    app = create_app()
    print("🚀 Starting YouTube Clone Backend Server...")
    app.run(debug=True, host='0.0.0.0', port=5000)
