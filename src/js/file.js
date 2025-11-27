/**
 * File Operations Module
 * Handles file download operations for Markdown content
 */

const FileOps = (() => {
  /**
   * Generates a timestamped filename for Markdown files
   * Format: markdown-YYYYMMDD-HHMMSS.md
   * @returns {string} - Generated filename with timestamp
   */
  const generateFilename = () => {
    const now = new Date();
    
    // Extract date components
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    
    // Extract time components
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    // Format: markdown-YYYYMMDD-HHMMSS.md
    return `markdown-${year}${month}${day}-${hours}${minutes}${seconds}.md`;
  };

  /**
   * Downloads Markdown content as a .md file
   * Creates a blob, generates a download link, and triggers download
   * @param {string} content - Markdown content to download
   * @returns {void}
   */
  const downloadMarkdown = (content) => {
    if (!content || typeof content !== 'string') {
      console.warn('Invalid content provided to downloadMarkdown');
      return;
    }

    try {
      // Create a blob from the content
      const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
      
      // Generate filename with timestamp
      const filename = generateFilename();
      
      // Create a temporary URL for the blob
      const url = URL.createObjectURL(blob);
      
      // Create a temporary anchor element
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      
      // Append to body (required for Firefox)
      document.body.appendChild(link);
      
      // Trigger the download
      link.click();
      
      // Clean up: remove the link and revoke the URL
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download Markdown file:', error);
      // Show error toast
      const toast = document.getElementById('toast');
      if (toast) {
        toast.textContent = 'Failed to download file';
        toast.classList.add('show');
        setTimeout(() => {
          toast.classList.remove('show');
        }, 3000);
      }
    }
  };

  // Public API
  return {
    downloadMarkdown,
    generateFilename
  };
})();
