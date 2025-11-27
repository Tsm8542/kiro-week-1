/**
 * Clipboard Module
 * Handles copying content to clipboard and displaying notifications
 */

const Clipboard = (() => {
  /**
   * Shows a toast notification indicating content was copied
   * @returns {void}
   */
  const showCopiedToast = () => {
    const toast = document.getElementById('toast');
    if (!toast) {
      console.warn('Toast element not found');
      return;
    }

    // Set toast message
    toast.textContent = 'Copied to clipboard!';
    
    // Add show class to display toast
    toast.classList.add('show');

    // Remove show class after 2 seconds
    setTimeout(() => {
      toast.classList.remove('show');
    }, 2000);
  };

  /**
   * Copies text to clipboard using the Clipboard API
   * Falls back to alert if Clipboard API is unavailable
   * @param {string} text - Text to copy to clipboard
   * @returns {Promise<boolean>} - Promise that resolves to true if copy succeeded, false otherwise
   */
  const copyToClipboard = async (text) => {
    if (!text || typeof text !== 'string') {
      console.warn('Invalid text provided to copyToClipboard');
      return false;
    }

    // Check if Clipboard API is available
    if (!navigator.clipboard) {
      console.warn('Clipboard API not available');
      // Fallback: show alert to user
      showFallbackCopyMessage();
      return false;
    }

    try {
      // Use Clipboard API to copy text
      await navigator.clipboard.writeText(text);
      showCopiedToast();
      return true;
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      showFallbackCopyMessage();
      return false;
    }
  };

  /**
   * Shows a fallback message when Clipboard API is unavailable
   * @returns {void}
   */
  const showFallbackCopyMessage = () => {
    const toast = document.getElementById('toast');
    if (!toast) {
      console.warn('Toast element not found');
      return;
    }

    toast.textContent = 'Please copy manually (Ctrl+C or Cmd+C)';
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  };

  // Public API
  return {
    copyToClipboard,
    showCopiedToast
  };
})();
