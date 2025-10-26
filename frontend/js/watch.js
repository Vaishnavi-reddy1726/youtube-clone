// Video watch page logic

let currentVideoId = null;

document.addEventListener('DOMContentLoaded', async () => {
    // Update header
    updateUserSection();

    // Get video ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    currentVideoId = urlParams.get('id');

    if (!currentVideoId) {
        alert('No video selected');
        window.location.href = 'index.html';
        return;
    }

    // Load video and comments
    await loadVideo();
    await loadComments();

    // Set up comment submission
    const submitCommentBtn = document.getElementById('submit-comment');
    if (submitCommentBtn) {
        submitCommentBtn.addEventListener('click', handleCommentSubmit);
    }

    // Like/Dislike buttons
    document.getElementById('like-btn').addEventListener('click', handleLike);
    document.getElementById('dislike-btn').addEventListener('click', handleDislike);
});

function updateUserSection() {
    const userSection = document.getElementById('user-section');
    if (!userSection) return;

    if (api.isLoggedIn()) {
        const user = api.getCurrentUser();
        userSection.innerHTML = `
            <span style="margin-right: 10px;">Hi, ${user.username}!</span>
            <button onclick="api.logout()" class="btn btn--secondary">Logout</button>
        `;
    } else {
        userSection.innerHTML = `
            <button onclick="window.location.href='login.html'" class="btn btn--primary">Login</button>
        `;
    }
}

async function loadVideo() {
    try {
        const video = await api.getVideo(currentVideoId);

        // Set video player
        const videoFrame = document.getElementById('video-frame');
        const videoUrl = video.video_url;
        
        // Check if it's a YouTube URL
        if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
            const videoId = extractYouTubeId(videoUrl);
            videoFrame.src = `https://www.youtube.com/embed/${videoId}`;
        } else {
            // For other video URLs, use direct embed
            videoFrame.src = videoUrl;
        }

        // Set video details
        document.getElementById('video-title').textContent = video.title;
        document.getElementById('video-views').textContent = `${formatViews(video.views)} views`;
        document.getElementById('likes-count').textContent = video.likes;
        document.getElementById('dislikes-count').textContent = video.dislikes;
        document.getElementById('video-description').textContent = video.description || 'No description';

        // Set channel info
        if (video.creator) {
            document.getElementById('channel-name').textContent = video.creator.username;
            document.getElementById('channel-avatar').src = video.creator.avatar_url || 'https://via.placeholder.com/48';
            document.getElementById('channel-subscribers').textContent = `${video.creator.subscriber_count} subscribers`;
        }

    } catch (error) {
        console.error('Error loading video:', error);
        alert('Error loading video');
    }
}

async function loadComments() {
    const commentsList = document.getElementById('comments-list');
    
    try {
        const comments = await api.getComments(currentVideoId);
        
        if (comments.length === 0) {
            commentsList.innerHTML = '<p>No comments yet. Be the first to comment!</p>';
            return;
        }

        commentsList.innerHTML = '';
        comments.forEach(comment => {
            commentsList.appendChild(createCommentElement(comment));
        });

    } catch (error) {
        console.error('Error loading comments:', error);
        commentsList.innerHTML = '<p>Error loading comments</p>';
    }
}

function createCommentElement(comment) {
    const div = document.createElement('div');
    div.className = 'comment';
    
    div.innerHTML = `
        <img src="${comment.author.avatar_url || 'https://via.placeholder.com/36'}" 
             alt="${comment.author.username}" 
             class="channel-avatar">
        <div class="comment-content">
            <div class="comment-author">
                ${comment.author.username} • ${formatDate(comment.created_at)}
            </div>
            <div class="comment-text">${comment.content}</div>
            <div style="margin-top: 8px;">
                <button class="action-btn">👍 ${comment.likes}</button>
                ${comment.reply_count > 0 ? `<span style="margin-left: 12px; font-size: 12px; color: #065fd4;">${comment.reply_count} replies</span>` : ''}
            </div>
        </div>
    `;
    
    return div;
}

async function handleCommentSubmit() {
    const commentInput = document.getElementById('comment-input');
    const content = commentInput.value.trim();

    if (!content) {
        alert('Please enter a comment');
        return;
    }

    if (!api.isLoggedIn()) {
        alert('Please login to comment');
        window.location.href = 'login.html';
        return;
    }

    try {
        await api.addComment(currentVideoId, content);
        commentInput.value = '';
        await loadComments();
        alert('Comment added successfully!');
    } catch (error) {
        console.error('Error adding comment:', error);
        alert('Error adding comment: ' + error.message);
    }
}

async function handleLike() {
    if (!api.isLoggedIn()) {
        alert('Please login to like videos');
        window.location.href = 'login.html';
        return;
    }

    try {
        const result = await api.likeVideo(currentVideoId);
        document.getElementById('likes-count').textContent = result.likes;
    } catch (error) {
        console.error('Error liking video:', error);
    }
}

async function handleDislike() {
    if (!api.isLoggedIn()) {
        alert('Please login to dislike videos');
        window.location.href = 'login.html';
        return;
    }

    try {
        const result = await api.dislikeVideo(currentVideoId);
        document.getElementById('dislikes-count').textContent = result.dislikes;
    } catch (error) {
        console.error('Error disliking video:', error);
    }
}

function extractYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

function formatViews(views) {
    if (views >= 1000000) return (views / 1000000).toFixed(1) + 'M';
    if (views >= 1000) return (views / 1000).toFixed(1) + 'K';
    return views.toString();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
}
