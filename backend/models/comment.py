from . import db
from datetime import datetime

class Comment(db.Model):
    __tablename__ = 'comments'
    
    id = db.Column(db.Integer, primary_key=True)
    content = db.Column(db.Text, nullable=False)
    likes = db.Column(db.Integer, default=0)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    video_id = db.Column(db.Integer, db.ForeignKey('videos.id'), nullable=False)
    parent_id = db.Column(db.Integer, db.ForeignKey('comments.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Self-referential relationship for replies
    replies = db.relationship('Comment', 
                             backref=db.backref('parent', remote_side=[id]),
                             lazy=True,
                             cascade='all, delete-orphan')
    
    def to_dict(self, include_replies=False):
        data = {
            'id': self.id,
            'content': self.content,
            'likes': self.likes,
            'author': {
                'id': self.author.id,
                'username': self.author.username,
                'avatar_url': self.author.avatar_url
            },
            'created_at': self.created_at.isoformat()
        }
        
        if include_replies:
            data['replies'] = [reply.to_dict() for reply in self.replies]
        else:
            data['reply_count'] = len(self.replies)
        
        return data
