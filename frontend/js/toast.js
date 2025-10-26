// toast.js

/**
 * Shows a toast notification on the page.
 * @param {string} message - The message to display.
 * @param {string} [type='info'] - The type of toast: 'info', 'success', 'error'.
 */
export function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3000);
}
