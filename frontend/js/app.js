// app.js - Homepage - Load and display videos
import { api } from './api.js';
import { showToast } from './toast.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Update header with user info
  updateUserSection();

  // Set up upload button click event
  const uploadBtn = document.getElementById('upload-btn');
  if (uploadBtn) {
    uploadBtn.addEventListener('click', () => {
      if (api.isLoggedIn()) {
        window.location.href = 'upload.html';
      } else {
        alert('Please login to upload videos');
        window.location.href = 'login.html';
      }
    });
  }

  // Load videos for the first page
  await loadVideos();

  // Search functionality
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.querySelector('.search-btn');

  if (searchBtn) {
    searchBtn.addEventListener('click', performSearch);
  }

  if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        performSearch();
      }
    });
  }

  // Theme toggle
  const themeBtn = document.getElementById('toggle-theme');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      document.body.classList.toggle('dark-mode');
      localStorage.setItem(
        'theme',
        document.body.classList.contains('dark-mode') ? 'dark' : 'light'
      );
    });

    if (localStorage.getItem('theme') === 'dark') {
      document.body.classList.add('dark-mode');
    }
  }
});

// Update header to show login/logout based on auth state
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

// Load videos and display as cards
async function loadVideos(page = 1) {
  const videosGrid = document.getElementById('videos-grid');
  if (!videosGrid) return;

  // Show loading skeletons
  if (page === 1) {
    videosGrid.innerHTML = `
      <div class="skeleton-card skeleton"></div>
      <div class="skeleton-card skeleton"></div>
      <div class="skeleton-card skeleton"></div>
      <div class="skeleton-card skeleton"></div>
    `;
  }

  try {
    const data = await api.getVideos(page);
    if (page === 1) videosGrid.innerHTML = ''; // Clear skeletons on first load
    if (data.videos.length === 0 && page === 1) {
      videosGrid.innerHTML = '<div class="loading">No videos yet. Be the first to upload!</div>';
      return;
    }
    data.videos.forEach((video) => {
      videosGrid.appendChild(createVideoCard(video));
    });
  } catch (error) {
    console.error('Error loading videos:', error);
    if (page === 1) {
      videosGrid.innerHTML = '<div class="loading">Error loading videos. Please refresh the page.</div>';
    }
  }
}

// Create video card element
function createVideoCard(video) {
  const card = document.createElement('div');
  card.className = 'video-card';

  card.onclick = () => {
    window.location.href = `watch.html?id=${video.id}`;
  };

  const views = formatViews(video.views);
  const uploadDate = formatDate(video.created_at);

  card.innerHTML = `
    <img src="${video.thumbnail_url || 'https://via.placeholder.com/320x180?text=No+Thumbnail'}" alt="${video.title}" class="video-thumbnail" onerror="this.src='https://via.placeholder.com/320x180?text=Video'">
    <div class="video-details">
      <img src="${video.creator?.avatar_url || 'https://via.placeholder.com/36'}" alt="${video.creator?.username}" class="channel-avatar" />
      <div class="video-meta">
        <h3>${video.title}</h3>
        <p>${video.creator?.username || 'Unknown'}</p>
        <p>${views} views • ${uploadDate}</p>
      </div>
    </div>
  `;

  return card;
}

// Format views count for display
function formatViews(views) {
  if (views >= 1000000) {
    return (views / 1000000).toFixed(1) + 'M';
  } else if (views >= 1000) {
    return (views / 1000).toFixed(1) + 'K';
  }
  return views.toString();
}

// Format upload date for display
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

let currentPage = 1;
let loading = false;

window.addEventListener('scroll', () => {
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500) {
    if (!loading) {
      currentPage++;
      loading = true;
      loadVideos(currentPage).then(() => {
        loading = false;
      });
    }
  }
});

// Search functionality
function performSearch() {
  const searchInput = document.getElementById('search-input');
  const query = searchInput.value.trim().toLowerCase();

  if (!query) {
    loadVideos();
    return;
  }

  const videoCards = document.querySelectorAll('.video-card');
  let visibleCount = 0;

  videoCards.forEach((card) => {
    const title = card.querySelector('h3').textContent.toLowerCase();
    const channel = card.querySelector('.video-meta p').textContent.toLowerCase();

    if (title.includes(query) || channel.includes(query)) {
      card.style.display = 'block';
      visibleCount++;
    } else {
      card.style.display = 'none';
    }
  });

  if (visibleCount === 0) {
    const videosGrid = document.getElementById('videos-grid');
    if (videosGrid) {
      videosGrid.innerHTML = '<div class="loading">No videos found matching your search.</div>';
    }
  }
}
