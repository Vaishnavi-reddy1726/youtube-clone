// auth.js - Login and Signup page logic
import { api } from './api.js';
import { showToast } from './toast.js';

document.addEventListener('DOMContentLoaded', () => {
  // Get tab and form elements
  const loginTab = document.getElementById('login-tab');
  const signupTab = document.getElementById('signup-tab');
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');

  // Tab switching event handlers
  loginTab.addEventListener('click', () => {
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginForm.style.display = 'block';
    signupForm.style.display = 'none';
  });

  signupTab.addEventListener('click', () => {
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    signupForm.style.display = 'block';
    loginForm.style.display = 'none';
  });

  // Login form submission
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const messageEl = document.getElementById('login-message');

    if (!email || !password) {
      messageEl.textContent = 'Please enter email and password';
      messageEl.style.color = '#d32f2f';
      return;
    }

    try {
      messageEl.textContent = 'Logging in...';
      messageEl.style.color = '#065fd4';

      await api.login(email, password);

      messageEl.textContent = 'Login successful! Redirecting...';
      messageEl.style.color = '#0f9d58';

      showToast('Login successful!', 'success');

      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    } catch (error) {
      messageEl.textContent = error.message || 'Login failed. Please try again.';
      messageEl.style.color = '#d32f2f';
      showToast('Login failed. Please try again.', 'error');
    }
  });

  // Signup form submission
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('signup-username').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;
    const messageEl = document.getElementById('signup-message');

    // Validate inputs
    if (!username || !email || !password || !confirmPassword) {
      messageEl.textContent = 'All fields are required!';
      messageEl.style.color = '#d32f2f';
      return;
    }

    if (password !== confirmPassword) {
      messageEl.textContent = 'Passwords do not match!';
      messageEl.style.color = '#d32f2f';
      return;
    }

    if (password.length < 6) {
      messageEl.textContent = 'Password must be at least 6 characters!';
      messageEl.style.color = '#d32f2f';
      return;
    }

    try {
      messageEl.textContent = 'Creating account...';
      messageEl.style.color = '#065fd4';

      await api.signup(username, email, password);

      messageEl.textContent = 'Account created! Please login.';
      messageEl.style.color = '#0f9d58';
      showToast('Account created successfully! Please login.', 'success');

      // Switch to login tab after creation
      setTimeout(() => {
        loginTab.click();
        document.getElementById('login-email').value = email;
      }, 1500);
    } catch (error) {
      messageEl.textContent = error.message || 'Signup failed. Please try again.';
      messageEl.style.color = '#d32f2f';
      showToast('Signup failed. Please try again.', 'error');
    }
  });
});
