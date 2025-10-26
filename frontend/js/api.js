// API Base URL - Flask backend
const API_BASE_URL = 'http://localhost:5000/api';

// API Class - Handles all backend communication
class API {
    constructor() {
        this.token = localStorage.getItem('token');
        this.user = JSON.parse(localStorage.getItem('user') || 'null');
    }

    // Generic request method
    async request(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        // Add JWT token if user is logged in
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        try {
            console.log('🔵 Sending request to:', `${API_BASE_URL}${endpoint}`);
            console.log('🔵 Headers:', headers);
            
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                ...options,
                headers
            });

            console.log('🔵 Response status:', response.status);

            const data = await response.json();
            console.log('🔵 Response data:', data);

            if (!response.ok) {
                throw new Error(data.error || data.message || 'Something went wrong');
            }

            return data;
        } catch (error) {
            console.error('❌ API Error:', error);
            throw error;
        }
    }

    // ========== AUTH ENDPOINTS ==========

    async signup(username, email, password) {
        const data = await this.request('/auth/signup', {
            method: 'POST',
            body: JSON.stringify({ username, email, password })
        });
        return data;
    }

    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        if (data.token && data.user) {
            this.token = data.token;
            this.user = data.user;
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            console.log('✅ Login successful, token stored');
        }

        return data;
    }

    logout() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    }

    isLoggedIn() {
        const loggedIn = !!this.token;
        console.log('🔍 Is logged in?', loggedIn);
        return loggedIn;
    }

    getCurrentUser() {
        return this.user;
    }

    // ========== VIDEO ENDPOINTS ==========

    async getVideos(page = 1, perPage = 20) {
        return await this.request(`/videos/?page=${page}&per_page=${perPage}`);
    }

    async getVideo(videoId) {
        return await this.request(`/videos/${videoId}`);
    }

    async uploadVideo(title, description, videoUrl, thumbnailUrl) {
        console.log('📤 Uploading video...');
        console.log('Token:', this.token);
        
        return await this.request('/videos/upload', {
            method: 'POST',
            body: JSON.stringify({
                title: title,
                description: description,
                video_url: videoUrl,
                thumbnail_url: thumbnailUrl || 'https://via.placeholder.com/320x180?text=Video'
            })
        });
    }

    async likeVideo(videoId) {
        return await this.request(`/videos/${videoId}/like`, {
            method: 'POST'
        });
    }

    async dislikeVideo(videoId) {
        return await this.request(`/videos/${videoId}/dislike`, {
            method: 'POST'
        });
    }

    // ========== COMMENT ENDPOINTS ==========

    async getComments(videoId) {
        return await this.request(`/comments/video/${videoId}`);
    }

    async addComment(videoId, content, parentId = null) {
        return await this.request(`/comments/video/${videoId}`, {
            method: 'POST',
            body: JSON.stringify({
                content,
                parent_id: parentId
            })
        });
    }

    async deleteComment(commentId) {
        return await this.request(`/comments/${commentId}`, {
            method: 'DELETE'
        });
    }
}

// Create global API instance
const api = new API();
console.log('✅ API initialized');
