/**
 * Application Module
 * Orchestrates the main application logic including theme management,
 * event handling, and real-time conversion
 */

const App = (() => {
  // Configuration
  const CONFIG = {
    DEBOUNCE_DELAY: 300,
    THEME_STORAGE_KEY: 'markdown-cleaner-theme',
    LIGHT_MODE_CLASS: 'light-mode',
    DARK_MODE_CLASS: 'dark-mode'
  };

  // State
  let debounceTimer = null;
  let currentTheme = null;

  /**
   * Detects the system theme preference
   * @returns {string} - 'light' or 'dark'
   */
  const detectSystemTheme = () => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  };

  /**
   * Gets the current theme from localStorage or system preference
   * @returns {string} - 'light' or 'dark'
   */
  const getStoredTheme = () => {
    const stored = localStorage.getItem(CONFIG.THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    return detectSystemTheme();
  };

  /**
   * Applies the theme to the DOM
   * @param {string} theme - 'light' or 'dark'
   * @returns {void}
   */
  const applyTheme = (theme) => {
    const body = document.body;
    
    if (theme === 'dark') {
      body.classList.remove(CONFIG.LIGHT_MODE_CLASS);
      body.classList.add(CONFIG.DARK_MODE_CLASS);
      updateThemeIcon('☀️');
    } else {
      body.classList.remove(CONFIG.DARK_MODE_CLASS);
      body.classList.add(CONFIG.LIGHT_MODE_CLASS);
      updateThemeIcon('🌙');
    }
    
    currentTheme = theme;
  };

  /**
   * Updates the theme toggle button icon
   * @param {string} icon - Emoji icon to display
   * @returns {void}
   */
  const updateThemeIcon = (icon) => {
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
      themeIcon.textContent = icon;
    }
  };

  /**
   * Toggles between light and dark themes
   * Persists preference to localStorage
   * @returns {void}
   */
  const toggleTheme = () => {
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
    localStorage.setItem(CONFIG.THEME_STORAGE_KEY, newTheme);
  };

  /**
   * Updates the output panel with converted Markdown
   * @param {string} markdown - Converted Markdown content
   * @returns {void}
   */
  const updateOutput = (markdown) => {
    const outputCode = document.getElementById('outputCode');
    if (outputCode) {
      outputCode.textContent = markdown;
    }
    updateButtonStates();
  };

  /**
   * Updates button states based on output content
   * Disables copy and download buttons if output is empty
   * @returns {void}
   */
  const updateButtonStates = () => {
    const outputCode = document.getElementById('outputCode');
    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    
    const hasContent = outputCode && outputCode.textContent.trim().length > 0;
    
    if (copyBtn) {
      copyBtn.disabled = !hasContent;
    }
    if (downloadBtn) {
      downloadBtn.disabled = !hasContent;
    }
  };

  /**
   * Handles input event with debouncing
   * Converts input to Markdown and updates output
   * @param {Event} event - Input event
   * @returns {void}
   */
  const handleInput = (event) => {
    // Clear existing debounce timer
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    // Set new debounce timer
    debounceTimer = setTimeout(() => {
      const inputPanel = document.getElementById('inputPanel');
      if (inputPanel) {
        const inputText = inputPanel.textContent;
        const markdown = Converter.convertToMarkdown(inputText);
        updateOutput(markdown);
      }
    }, CONFIG.DEBOUNCE_DELAY);
  };

  /**
   * Handles copy button click
   * Copies output to clipboard
   * @returns {void}
   */
  const handleCopy = async () => {
    const outputCode = document.getElementById('outputCode');
    if (outputCode && outputCode.textContent.trim().length > 0) {
      await Clipboard.copyToClipboard(outputCode.textContent);
    }
  };

  /**
   * Handles download button click
   * Downloads output as Markdown file
   * @returns {void}
   */
  const handleDownload = () => {
    const outputCode = document.getElementById('outputCode');
    if (outputCode && outputCode.textContent.trim().length > 0) {
      FileOps.downloadMarkdown(outputCode.textContent);
    }
  };

  /**
   * Handles clear button click
   * Clears both input and output panels
   * @returns {void}
   */
  const handleClear = () => {
    const inputPanel = document.getElementById('inputPanel');
    const outputCode = document.getElementById('outputCode');
    
    if (inputPanel) {
      inputPanel.textContent = '';
      inputPanel.focus();
    }
    if (outputCode) {
      outputCode.textContent = '';
    }
    
    updateButtonStates();
  };

  /**
   * Attaches event listeners to DOM elements
   * @returns {void}
   */
  const attachEventListeners = () => {
    // Input panel
    const inputPanel = document.getElementById('inputPanel');
    if (inputPanel) {
      inputPanel.addEventListener('input', handleInput);
      inputPanel.addEventListener('paste', () => {
        // Trigger input event after paste
        setTimeout(() => {
          inputPanel.dispatchEvent(new Event('input'));
        }, 0);
      });
    }

    // Theme toggle button
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', toggleTheme);
    }

    // Copy button
    const copyBtn = document.getElementById('copyBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', handleCopy);
    }

    // Download button
    const downloadBtn = document.getElementById('downloadBtn');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', handleDownload);
    }

    // Clear button
    const clearBtn = document.getElementById('clearBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', handleClear);
    }
  };

  /**
   * Initializes the application
   * Sets up theme, attaches event listeners, and initializes UI state
   * @returns {void}
   */
  const init = () => {
    // Initialize theme
    const theme = getStoredTheme();
    applyTheme(theme);

    // Attach event listeners
    attachEventListeners();

    // Initialize button states
    updateButtonStates();

    // Focus input panel
    const inputPanel = document.getElementById('inputPanel');
    if (inputPanel) {
      inputPanel.focus();
    }
  };

  // Public API
  return {
    init,
    handleInput,
    handleCopy,
    handleDownload,
    handleClear,
    toggleTheme,
    updateOutput,
    updateButtonStates
  };
})();

// Initialize application when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', App.init);
} else {
  App.init();
}
