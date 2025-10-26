import { api } from './api.js';
import { showToast } from './toast.js';

document.addEventListener('DOMContentLoaded', () => {
  console.log('📄 Upload page loaded');

  // Check if user is logged in
  if (!api.isLoggedIn()) {
    console.log('❌ User not logged in, redirecting...');
    alert('Please login to upload videos');
    window.location.href = 'login.html';
    return;
  }

  console.log('✅ User is logged in');

  // Attach form submit event
  const uploadForm = document.getElementById('upload-form');
  if (uploadForm) {
    uploadForm.addEventListener('submit', handleUpload);
  } else {
    console.error('Upload form not found');
  }
});

async function handleUpload(e) {
  e.preventDefault();

  console.log('📤 Upload form submitted');

  const title = document.getElementById('video-title').value.trim();
  const description = document.getElementById('video-description').value.trim();
  const videoUrl = document.getElementById('video-url').value.trim();
  const thumbnailUrl = document.getElementById('thumbnail-url').value.trim();
  const messageEl = document.getElementById('upload-message');

  console.log('Form data:', { title, description, videoUrl, thumbnailUrl });

  // Validation
  if (!title || !videoUrl) {
    showMessage(messageEl, 'Please fill in all required fields', 'error');
    return;
  }

  try {
    showMessage(messageEl, 'Uploading video...', 'info');

    const result = await api.uploadVideo(
      title,
      description,
      videoUrl,
      thumbnailUrl || 'https://via.placeholder.com/320x180?text=Video'
    );

    console.log('✅ Upload successful:', result);

    showMessage(messageEl, 'Video uploaded successfully! Redirecting...', 'success');
    showToast('Video uploaded successfully!', 'success');

    setTimeout(() => {
      window.location.href = `watch.html?id=${result.video.id}`;
    }, 2000);
  } catch (error) {
    console.error('❌ Upload error:', error);
    showMessage(messageEl, error.message || 'Upload failed. Please try again.', 'error');
    showToast(`Upload failed: ${error.message}`, 'error');
  }
}

function showMessage(element, message, type) {
  element.textContent = message;
  element.className = `upload-message ${type}`;
  element.style.display = 'block';
}
