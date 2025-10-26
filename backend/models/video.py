from . import db
from datetime import datetime

class Video(db.Model):
    __tablename__ = 'videos'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    video_url = db.Column(db.String(500), nullable=False)
    thumbnail_url = db.Column(db.String(500))
    duration = db.Column(db.Integer, default=0)  # in seconds
    views = db.Column(db.Integer, default=0)
    likes = db.Column(db.Integer, default=0)
    dislikes = db.Column(db.Integer, default=0)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    comments = db.relationship('Comment', backref='video', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self, include_creator=True):
        data = {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'video_url': self.video_url,
            'thumbnail_url': self.thumbnail_url,
            'duration': self.duration,
            'views': self.views,
            'likes': self.likes,
            'dislikes': self.dislikes,
            'created_at': self.created_at.isoformat()
        }
        
        if include_creator and self.creator:
            data['creator'] = {
                'id': self.creator.id,
                'username': self.creator.username,
                'avatar_url': self.creator.avatar_url
            }
        
        return data