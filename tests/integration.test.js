import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/**
 * Integration Tests: Full Workflows
 * 
 * Tests for complete user workflows including paste, convert, copy, download, and theme management
 * 
 * Validates: Requirements 1.1, 5.1, 5.2, 5.3, 6.2
 */

describe('Integration Tests: Full Workflows', () => {
  let App;
  let mockClipboard;
  let mockFileOps;

  beforeEach(() => {
    // Create complete DOM structure
    const container = document.createElement('div');
    container.id = 'container';
    document.body.appendChild(container);

    const header = document.createElement('header');
    header.id = 'header';
    container.appendChild(header);

    const themeToggle = document.createElement('button');
    themeToggle.id = 'theme-toggle';
    header.appendChild(themeToggle);

    const inputPanel = document.createElement('div');
    inputPanel.id = 'input-panel';
    inputPanel.contentEditable = 'true';
    container.appendChild(inputPanel);

    const outputPanel = document.createElement('pre');
    outputPanel.id = 'output-panel';
    container.appendChild(outputPanel);

    const copyBtn = document.createElement('button');
    copyBtn.id = 'copy-btn';
    container.appendChild(copyBtn);

    const downloadBtn = document.createElement('button');
    downloadBtn.id = 'download-btn';
    container.appendChild(downloadBtn);

    const clearBtn = document.createElement('button');
    clearBtn.id = 'clear-btn';
    container.appendChild(clearBtn);

    const toast = document.createElement('div');
    toast.id = 'toast';
    container.appendChild(toast);

    // Mock localStorage
    const store = {};
    global.localStorage = {
      getItem: vi.fn((key) => store[key] || null),
      setItem: vi.fn((key, value) => {
        store[key] = value.toString();
      }),
      removeItem: vi.fn((key) => {
        delete store[key];
      }),
      clear: vi.fn(() => {
        Object.keys(store).forEach(key => delete store[key]);
      })
    };

    // Mock clipboard
    mockClipboard = {
      copyToClipboard: vi.fn().mockResolvedValue(true),
      showCopiedToast: vi.fn()
    };

    // Mock file operations
    mockFileOps = {
      downloadMarkdown: vi.fn(),
      generateFilename: vi.fn(() => 'markdown-20240101-120000.md')
    };

    // Define complete App module
    App = (() => {
      let debounceTimer = null;

      const convertToMarkdown = (inputText) => {
        if (!inputText || typeof inputText !== 'string') {
          return '';
        }

        if (inputText.trim().length === 0) {
          return '';
        }

        const isHtmlContent = /<[a-z][\s\S]*>/i.test(inputText.trim());

        if (!isHtmlContent) {
          return inputText;
        }

        let markdown = inputText;
        markdown = markdown.replace(/<strong>(.*?)<\/strong>/gi, '**$1**');
        markdown = markdown.replace(/<b>(.*?)<\/b>/gi, '**$1**');
        markdown = markdown.replace(/<em>(.*?)<\/em>/gi, '*$1*');
        markdown = markdown.replace(/<i>(.*?)<\/i>/gi, '*$1*');
        markdown = markdown.replace(/<h1>(.*?)<\/h1>/gi, '# $1');
        markdown = markdown.replace(/<h2>(.*?)<\/h2>/gi, '## $1');
        markdown = markdown.replace(/<h3>(.*?)<\/h3>/gi, '### $1');
        markdown = markdown.replace(/<h4>(.*?)<\/h4>/gi, '#### $1');
        markdown = markdown.replace(/<h5>(.*?)<\/h5>/gi, '##### $1');
        markdown = markdown.replace(/<h6>(.*?)<\/h6>/gi, '###### $1');
        markdown = markdown.replace(/<[^>]*>/g, '');
        markdown = markdown.split('\n').map(line => line.trimEnd()).join('\n');
        markdown = markdown.replace(/\n\n\n+/g, '\n\n');
        markdown = markdown.trim();

        return markdown;
      };

      const updateOutput = (markdown) => {
        const outputPanel = document.getElementById('output-panel');
        if (outputPanel) {
          outputPanel.textContent = markdown;
        }
      };

      const updateButtonStates = () => {
        const inputPanel = document.getElementById('input-panel');
        const copyBtn = document.getElementById('copy-btn');
        const downloadBtn = document.getElementById('download-btn');
        const clearBtn = document.getElementById('clear-btn');

        const hasContent = (inputPanel.textContent || '').trim().length > 0;

        if (copyBtn) copyBtn.disabled = !hasContent;
        if (downloadBtn) downloadBtn.disabled = !hasContent;
        if (clearBtn) clearBtn.disabled = !hasContent;
      };

      const handleInput = (event) => {
        if (debounceTimer) {
          clearTimeout(debounceTimer);
        }

        debounceTimer = setTimeout(() => {
          const inputPanel = document.getElementById('input-panel');
          const inputText = inputPanel.textContent || '';
          const markdown = convertToMarkdown(inputText);
          updateOutput(markdown);
          updateButtonStates();
        }, 50);
      };

      const handleCopy = async () => {
        const outputPanel = document.getElementById('output-panel');
        const content = outputPanel.textContent || '';

        if (content.trim().length > 0) {
          const success = await mockClipboard.copyToClipboard(content);
          if (success) {
            mockClipboard.showCopiedToast();
          }
        }
      };

      const handleDownload = () => {
        const outputPanel = document.getElementById('output-panel');
        const content = outputPanel.textContent || '';

        if (content.trim().length > 0) {
          mockFileOps.downloadMarkdown(content);
        }
      };

      const handleClear = () => {
        const inputPanel = document.getElementById('input-panel');
        const outputPanel = document.getElementById('output-panel');

        inputPanel.textContent = '';
        outputPanel.textContent = '';
        updateButtonStates();
      };

      const toggleTheme = () => {
        const currentTheme = localStorage.getItem('theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
        return newTheme;
      };

      const init = () => {
        const inputPanel = document.getElementById('input-panel');
        const copyBtn = document.getElementById('copy-btn');
        const downloadBtn = document.getElementById('download-btn');
        const clearBtn = document.getElementById('clear-btn');
        const themeToggle = document.getElementById('theme-toggle');

        if (inputPanel) {
          inputPanel.addEventListener('input', handleInput);
        }

        if (copyBtn) {
          copyBtn.addEventListener('click', handleCopy);
        }

        if (downloadBtn) {
          downloadBtn.addEventListener('click', handleDownload);
        }

        if (clearBtn) {
          clearBtn.addEventListener('click', handleClear);
        }

        if (themeToggle) {
          themeToggle.addEventListener('click', toggleTheme);
        }

        updateButtonStates();
      };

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
  });

  afterEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    const container = document.getElementById('container');
    if (container) container.remove();
  });

  describe('Paste HTML → Convert → Copy workflow', () => {
    it('should complete full HTML to Markdown to clipboard workflow', async () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      // Paste HTML
      inputPanel.textContent = '<p><strong>Bold text</strong></p>';
      App.handleInput({ target: inputPanel });

      // Verify conversion
      expect(outputPanel.textContent).toContain('**');

      // Copy to clipboard
      await App.handleCopy();

      expect(mockClipboard.copyToClipboard).toHaveBeenCalled();
      expect(mockClipboard.showCopiedToast).toHaveBeenCalled();
    });

    it('should handle complex HTML conversion and copy', async () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      const complexHtml = `
        <h1>Title</h1>
        <p><strong>Bold</strong> and <em>italic</em></p>
        <ul>
          <li>Item 1</li>
          <li>Item 2</li>
        </ul>
      `;

      inputPanel.textContent = complexHtml;
      App.handleInput({ target: inputPanel });

      const output = outputPanel.textContent;
      expect(output).toContain('#');
      expect(output).toContain('**');
      expect(output).toContain('*');
      expect(output).toContain('-');

      await App.handleCopy();

      expect(mockClipboard.copyToClipboard).toHaveBeenCalledWith(output);
    });

    it('should not copy empty conversion result', async () => {
      const inputPanel = document.getElementById('input-panel');

      inputPanel.textContent = '<p></p>';
      App.handleInput({ target: inputPanel });

      await App.handleCopy();

      expect(mockClipboard.copyToClipboard).not.toHaveBeenCalled();
    });
  });

  describe('Paste HTML → Convert → Download workflow', () => {
    it('should complete full HTML to Markdown to download workflow', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      // Paste HTML
      inputPanel.textContent = '<h1>Heading</h1>';
      App.handleInput({ target: inputPanel });

      // Verify conversion
      expect(outputPanel.textContent).toContain('#');

      // Download
      App.handleDownload();

      expect(mockFileOps.downloadMarkdown).toHaveBeenCalledWith('# Heading');
    });

    it('should handle complex HTML download', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      const complexHtml = `
        <h2>Section</h2>
        <p><strong>Important:</strong> <em>Read this</em></p>
        <ol>
          <li>First</li>
          <li>Second</li>
        </ol>
      `;

      inputPanel.textContent = complexHtml;
      App.handleInput({ target: inputPanel });

      const output = outputPanel.textContent;
      App.handleDownload();

      expect(mockFileOps.downloadMarkdown).toHaveBeenCalledWith(output);
    });

    it('should not download empty conversion result', () => {
      const inputPanel = document.getElementById('input-panel');

      inputPanel.textContent = '<div></div>';
      App.handleInput({ target: inputPanel });

      App.handleDownload();

      expect(mockFileOps.downloadMarkdown).not.toHaveBeenCalled();
    });
  });

  describe('Theme toggle affects all UI elements', () => {
    it('should toggle theme and update DOM', () => {
      const initialTheme = App.toggleTheme();
      expect(localStorage.getItem('theme')).toBe(initialTheme);

      const newTheme = App.toggleTheme();
      expect(newTheme).not.toBe(initialTheme);
      expect(document.documentElement.getAttribute('data-theme')).toBe(newTheme);
    });

    it('should persist theme across operations', () => {
      App.toggleTheme();
      const theme1 = localStorage.getItem('theme');

      const inputPanel = document.getElementById('input-panel');
      inputPanel.textContent = '# Test';
      App.handleInput({ target: inputPanel });

      const theme2 = localStorage.getItem('theme');
      expect(theme1).toBe(theme2);
    });

    it('should maintain theme through multiple toggles', () => {
      for (let i = 0; i < 5; i++) {
        App.toggleTheme();
      }

      const theme = localStorage.getItem('theme');
      expect(['light', 'dark']).toContain(theme);
    });

    it('should apply theme to document element', () => {
      App.toggleTheme();
      const theme = localStorage.getItem('theme');

      expect(document.documentElement.getAttribute('data-theme')).toBe(theme);
    });
  });

  describe('Clear button resets state', () => {
    it('should clear both panels and reset buttons', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');
      const copyBtn = document.getElementById('copy-btn');

      inputPanel.textContent = '<p><strong>Content</strong></p>';
      App.handleInput({ target: inputPanel });

      expect(outputPanel.textContent).toContain('**');
      expect(copyBtn.disabled).toBe(false);

      App.handleClear();

      expect(inputPanel.textContent).toBe('');
      expect(outputPanel.textContent).toBe('');
      expect(copyBtn.disabled).toBe(true);
    });

    it('should reset state for new input after clear', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      inputPanel.textContent = '# First';
      App.handleInput({ target: inputPanel });
      expect(outputPanel.textContent).toBe('# First');

      App.handleClear();

      inputPanel.textContent = '# Second';
      App.handleInput({ target: inputPanel });
      expect(outputPanel.textContent).toBe('# Second');
    });

    it('should maintain functionality after clear', async () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      inputPanel.textContent = '# Test';
      App.handleInput({ target: inputPanel });

      App.handleClear();

      inputPanel.textContent = '**Bold**';
      App.handleInput({ target: inputPanel });

      await App.handleCopy();

      expect(mockClipboard.copyToClipboard).toHaveBeenCalledWith('**Bold**');
    });
  });

  describe('Complete user workflows', () => {
    it('should handle full workflow: input → convert → copy → clear', async () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      // Input
      inputPanel.textContent = '<h1>Title</h1>';
      App.handleInput({ target: inputPanel });

      // Verify conversion
      expect(outputPanel.textContent).toContain('#');

      // Copy
      await App.handleCopy();
      expect(mockClipboard.copyToClipboard).toHaveBeenCalled();

      // Clear
      App.handleClear();
      expect(inputPanel.textContent).toBe('');
      expect(outputPanel.textContent).toBe('');
    });

    it('should handle full workflow: input → convert → download → clear', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      // Input
      inputPanel.textContent = '<p><strong>Important</strong></p>';
      App.handleInput({ target: inputPanel });

      // Verify conversion
      expect(outputPanel.textContent).toContain('**');

      // Download
      App.handleDownload();
      expect(mockFileOps.downloadMarkdown).toHaveBeenCalled();

      // Clear
      App.handleClear();
      expect(inputPanel.textContent).toBe('');
    });

    it('should handle workflow with theme toggle', async () => {
      const inputPanel = document.getElementById('input-panel');

      // Toggle theme
      App.toggleTheme();
      const theme1 = localStorage.getItem('theme');

      // Input and convert
      inputPanel.textContent = '# Heading';
      App.handleInput({ target: inputPanel });

      // Toggle theme again
      App.toggleTheme();
      const theme2 = localStorage.getItem('theme');

      expect(theme1).not.toBe(theme2);

      // Copy should still work
      await App.handleCopy();
      expect(mockClipboard.copyToClipboard).toHaveBeenCalled();
    });

    it('should handle multiple conversions in sequence', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      const testCases = [
        { input: '<h1>First</h1>', expected: '# First' },
        { input: '<p><strong>Bold</strong></p>', expected: '**Bold**' },
        { input: '<em>Italic</em>', expected: '*Italic*' }
      ];

      for (const testCase of testCases) {
        inputPanel.textContent = testCase.input;
        App.handleInput({ target: inputPanel });
        expect(outputPanel.textContent).toContain(testCase.expected);
      }
    });

    it('should handle rapid input changes', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      const inputs = [
        '<h1>One</h1>',
        '<h2>Two</h2>',
        '<h3>Three</h3>'
      ];

      for (const input of inputs) {
        inputPanel.textContent = input;
        App.handleInput({ target: inputPanel });
      }

      // Final output should be from last input
      expect(outputPanel.textContent).toContain('###');
    });
  });

  describe('Error handling in workflows', () => {
    it('should handle malformed HTML gracefully', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      inputPanel.textContent = '<p>Unclosed tag';
      App.handleInput({ target: inputPanel });

      // Should not throw and should produce some output
      expect(outputPanel.textContent).toBeDefined();
    });

    it('should handle mixed valid and invalid HTML', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      inputPanel.textContent = '<h1>Valid</h1><invalid>tag</invalid>';
      App.handleInput({ target: inputPanel });

      expect(outputPanel.textContent).toContain('#');
    });

    it('should handle very large input', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      const largeInput = '<p>' + 'Text '.repeat(1000) + '</p>';
      inputPanel.textContent = largeInput;
      App.handleInput({ target: inputPanel });

      expect(outputPanel.textContent.length).toBeGreaterThan(0);
    });
  });
});
