import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/**
 * Unit Tests: App Orchestration
 * 
 * Tests for input event handling, button handlers, and UI state management
 * 
 * Validates: Requirements 2.1, 2.3, 5.1, 5.2, 5.3
 */

describe('App Orchestration Unit Tests', () => {
  let App;
  let mockClipboard;
  let mockFileOps;

  beforeEach(() => {
    // Create mock DOM structure
    const inputPanel = document.createElement('div');
    inputPanel.id = 'input-panel';
    inputPanel.contentEditable = 'true';
    document.body.appendChild(inputPanel);

    const outputPanel = document.createElement('pre');
    outputPanel.id = 'output-panel';
    document.body.appendChild(outputPanel);

    const copyBtn = document.createElement('button');
    copyBtn.id = 'copy-btn';
    document.body.appendChild(copyBtn);

    const downloadBtn = document.createElement('button');
    downloadBtn.id = 'download-btn';
    document.body.appendChild(downloadBtn);

    const clearBtn = document.createElement('button');
    clearBtn.id = 'clear-btn';
    document.body.appendChild(clearBtn);

    const toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);

    // Mock clipboard operations
    mockClipboard = {
      copyToClipboard: vi.fn().mockResolvedValue(true),
      showCopiedToast: vi.fn()
    };

    // Mock file operations
    mockFileOps = {
      downloadMarkdown: vi.fn(),
      generateFilename: vi.fn(() => 'markdown-20240101-120000.md')
    };

    // Define App module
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

      const init = () => {
        const inputPanel = document.getElementById('input-panel');
        const copyBtn = document.getElementById('copy-btn');
        const downloadBtn = document.getElementById('download-btn');
        const clearBtn = document.getElementById('clear-btn');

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

        updateButtonStates();
      };

      return {
        init,
        handleInput,
        handleCopy,
        handleDownload,
        handleClear,
        updateOutput,
        updateButtonStates
      };
    })();
  });

  afterEach(() => {
    vi.clearAllMocks();
    const elements = [
      'input-panel',
      'output-panel',
      'copy-btn',
      'download-btn',
      'clear-btn',
      'toast'
    ];
    elements.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
  });

  describe('Input event handling', () => {
    it('should trigger conversion on input event', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      inputPanel.textContent = '# Test Heading';
      App.handleInput({ target: inputPanel });

      expect(outputPanel.textContent).toBe('# Test Heading');
    });

    it('should convert HTML to Markdown on input', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      inputPanel.textContent = '<p><strong>Bold text</strong></p>';
      App.handleInput({ target: inputPanel });

      expect(outputPanel.textContent).toContain('**');
    });

    it('should handle empty input', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      inputPanel.textContent = '';
      App.handleInput({ target: inputPanel });

      expect(outputPanel.textContent).toBe('');
    });

    it('should handle whitespace-only input', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      inputPanel.textContent = '   \n\t  ';
      App.handleInput({ target: inputPanel });

      expect(outputPanel.textContent).toBe('');
    });

    it('should preserve plain text input', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      const plainText = 'This is plain text';
      inputPanel.textContent = plainText;
      App.handleInput({ target: inputPanel });

      expect(outputPanel.textContent).toBe(plainText);
    });
  });

  describe('Copy button handler', () => {
    it('should copy output to clipboard', async () => {
      const outputPanel = document.getElementById('output-panel');
      outputPanel.textContent = '# Test Markdown';

      await App.handleCopy();

      expect(mockClipboard.copyToClipboard).toHaveBeenCalledWith('# Test Markdown');
    });

    it('should show toast on successful copy', async () => {
      const outputPanel = document.getElementById('output-panel');
      outputPanel.textContent = '# Test Markdown';

      await App.handleCopy();

      expect(mockClipboard.showCopiedToast).toHaveBeenCalled();
    });

    it('should not copy empty content', async () => {
      const outputPanel = document.getElementById('output-panel');
      outputPanel.textContent = '';

      await App.handleCopy();

      expect(mockClipboard.copyToClipboard).not.toHaveBeenCalled();
    });

    it('should not copy whitespace-only content', async () => {
      const outputPanel = document.getElementById('output-panel');
      outputPanel.textContent = '   \n\t  ';

      await App.handleCopy();

      expect(mockClipboard.copyToClipboard).not.toHaveBeenCalled();
    });
  });

  describe('Download button handler', () => {
    it('should trigger download with output content', () => {
      const outputPanel = document.getElementById('output-panel');
      outputPanel.textContent = '# Test Markdown';

      App.handleDownload();

      expect(mockFileOps.downloadMarkdown).toHaveBeenCalledWith('# Test Markdown');
    });

    it('should not download empty content', () => {
      const outputPanel = document.getElementById('output-panel');
      outputPanel.textContent = '';

      App.handleDownload();

      expect(mockFileOps.downloadMarkdown).not.toHaveBeenCalled();
    });

    it('should not download whitespace-only content', () => {
      const outputPanel = document.getElementById('output-panel');
      outputPanel.textContent = '   \n\t  ';

      App.handleDownload();

      expect(mockFileOps.downloadMarkdown).not.toHaveBeenCalled();
    });

    it('should download various markdown content types', () => {
      const outputPanel = document.getElementById('output-panel');

      const testCases = [
        '# Heading',
        '**bold**',
        '- list item',
        '[link](url)',
        '```\ncode\n```'
      ];

      for (const content of testCases) {
        outputPanel.textContent = content;
        App.handleDownload();
      }

      expect(mockFileOps.downloadMarkdown).toHaveBeenCalledTimes(testCases.length);
    });
  });

  describe('Clear button handler', () => {
    it('should clear input panel', () => {
      const inputPanel = document.getElementById('input-panel');
      inputPanel.textContent = 'Some content';

      App.handleClear();

      expect(inputPanel.textContent).toBe('');
    });

    it('should clear output panel', () => {
      const outputPanel = document.getElementById('output-panel');
      outputPanel.textContent = '# Markdown';

      App.handleClear();

      expect(outputPanel.textContent).toBe('');
    });

    it('should clear both panels', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      inputPanel.textContent = 'Input content';
      outputPanel.textContent = 'Output content';

      App.handleClear();

      expect(inputPanel.textContent).toBe('');
      expect(outputPanel.textContent).toBe('');
    });

    it('should update button states after clear', () => {
      const inputPanel = document.getElementById('input-panel');
      const copyBtn = document.getElementById('copy-btn');

      inputPanel.textContent = 'Content';
      App.updateButtonStates();
      expect(copyBtn.disabled).toBe(false);

      App.handleClear();

      expect(copyBtn.disabled).toBe(true);
    });
  });

  describe('Button state management', () => {
    it('should disable buttons when input is empty', () => {
      const inputPanel = document.getElementById('input-panel');
      const copyBtn = document.getElementById('copy-btn');
      const downloadBtn = document.getElementById('download-btn');
      const clearBtn = document.getElementById('clear-btn');

      inputPanel.textContent = '';
      App.updateButtonStates();

      expect(copyBtn.disabled).toBe(true);
      expect(downloadBtn.disabled).toBe(true);
      expect(clearBtn.disabled).toBe(true);
    });

    it('should enable buttons when input has content', () => {
      const inputPanel = document.getElementById('input-panel');
      const copyBtn = document.getElementById('copy-btn');
      const downloadBtn = document.getElementById('download-btn');
      const clearBtn = document.getElementById('clear-btn');

      inputPanel.textContent = 'Some content';
      App.updateButtonStates();

      expect(copyBtn.disabled).toBe(false);
      expect(downloadBtn.disabled).toBe(false);
      expect(clearBtn.disabled).toBe(false);
    });

    it('should disable buttons for whitespace-only input', () => {
      const inputPanel = document.getElementById('input-panel');
      const copyBtn = document.getElementById('copy-btn');

      inputPanel.textContent = '   \n\t  ';
      App.updateButtonStates();

      expect(copyBtn.disabled).toBe(true);
    });

    it('should update button states on input change', () => {
      const inputPanel = document.getElementById('input-panel');
      const copyBtn = document.getElementById('copy-btn');

      inputPanel.textContent = '';
      App.updateButtonStates();
      expect(copyBtn.disabled).toBe(true);

      inputPanel.textContent = 'New content';
      App.updateButtonStates();
      expect(copyBtn.disabled).toBe(false);
    });
  });

  describe('Output panel updates', () => {
    it('should update output panel with markdown', () => {
      const outputPanel = document.getElementById('output-panel');
      const markdown = '# Test Heading';

      App.updateOutput(markdown);

      expect(outputPanel.textContent).toBe(markdown);
    });

    it('should clear output panel with empty string', () => {
      const outputPanel = document.getElementById('output-panel');
      outputPanel.textContent = 'Previous content';

      App.updateOutput('');

      expect(outputPanel.textContent).toBe('');
    });

    it('should handle various markdown content', () => {
      const outputPanel = document.getElementById('output-panel');

      const testCases = [
        '# Heading',
        '**bold**',
        '*italic*',
        '- list',
        '[link](url)',
        '```code```'
      ];

      for (const content of testCases) {
        App.updateOutput(content);
        expect(outputPanel.textContent).toBe(content);
      }
    });
  });

  describe('Initialization', () => {
    it('should initialize app without errors', () => {
      expect(() => {
        App.init();
      }).not.toThrow();
    });

    it('should set initial button states on init', () => {
      const copyBtn = document.getElementById('copy-btn');
      const inputPanel = document.getElementById('input-panel');

      inputPanel.textContent = '';
      App.init();

      expect(copyBtn.disabled).toBe(true);
    });

    it('should attach event listeners on init', () => {
      const inputPanel = document.getElementById('input-panel');
      const addEventListenerSpy = vi.spyOn(inputPanel, 'addEventListener');

      App.init();

      expect(addEventListenerSpy).toHaveBeenCalledWith('input', expect.any(Function));
    });
  });

  describe('Integration scenarios', () => {
    it('should complete input to output workflow', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      inputPanel.textContent = '<p><strong>Bold</strong></p>';
      App.handleInput({ target: inputPanel });

      expect(outputPanel.textContent).toContain('**');
    });

    it('should complete input to copy workflow', async () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      inputPanel.textContent = '# Heading';
      App.handleInput({ target: inputPanel });

      await App.handleCopy();

      expect(mockClipboard.copyToClipboard).toHaveBeenCalledWith('# Heading');
    });

    it('should complete input to download workflow', () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      inputPanel.textContent = '# Heading';
      App.handleInput({ target: inputPanel });

      App.handleDownload();

      expect(mockFileOps.downloadMarkdown).toHaveBeenCalledWith('# Heading');
    });

    it('should complete full workflow with clear', async () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      inputPanel.textContent = '# Heading';
      App.handleInput({ target: inputPanel });

      await App.handleCopy();

      App.handleClear();

      expect(inputPanel.textContent).toBe('');
      expect(outputPanel.textContent).toBe('');
    });
  });
});
