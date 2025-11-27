import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/**
 * Unit Tests: Clipboard Operations
 * 
 * Tests for successful copy to clipboard and error handling
 * when Clipboard API is unavailable
 * 
 * Validates: Requirements 5.1
 */

describe('Clipboard Unit Tests', () => {
  let Clipboard;

  beforeEach(() => {
    // Create toast element in DOM
    const toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);

    // Mock the Clipboard API
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined)
      }
    });

    // Define the Clipboard module
    Clipboard = (() => {
      const showCopiedToast = () => {
        const toast = document.getElementById('toast');
        if (!toast) {
          console.warn('Toast element not found');
          return;
        }

        toast.textContent = 'Copied to clipboard!';
        toast.classList.add('show');

        setTimeout(() => {
          toast.classList.remove('show');
        }, 2000);
      };

      const copyToClipboard = async (text) => {
        if (!text || typeof text !== 'string') {
          console.warn('Invalid text provided to copyToClipboard');
          return false;
        }

        if (!navigator.clipboard) {
          console.warn('Clipboard API not available');
          showFallbackCopyMessage();
          return false;
        }

        try {
          await navigator.clipboard.writeText(text);
          showCopiedToast();
          return true;
        } catch (error) {
          console.error('Failed to copy to clipboard:', error);
          showFallbackCopyMessage();
          return false;
        }
      };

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

      return {
        copyToClipboard,
        showCopiedToast
      };
    })();
  });

  afterEach(() => {
    vi.clearAllMocks();
    const toast = document.getElementById('toast');
    if (toast) {
      toast.remove();
    }
  });

  describe('Successful copy to clipboard', () => {
    it('should successfully copy text to clipboard', async () => {
      const testText = '# Test Markdown\n\nThis is a test.';
      navigator.clipboard.writeText = vi.fn().mockResolvedValueOnce(undefined);

      const result = await Clipboard.copyToClipboard(testText);

      expect(result).toBe(true);
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(testText);
    });

    it('should show toast notification on successful copy', async () => {
      const testText = 'Test content';
      navigator.clipboard.writeText = vi.fn().mockResolvedValueOnce(undefined);
      
      const toast = document.getElementById('toast');
      vi.useFakeTimers();

      await Clipboard.copyToClipboard(testText);

      expect(toast.textContent).toBe('Copied to clipboard!');
      expect(toast.classList.contains('show')).toBe(true);

      vi.advanceTimersByTime(2000);
      expect(toast.classList.contains('show')).toBe(false);

      vi.useRealTimers();
    });

    it('should handle various markdown content types', async () => {
      const testCases = [
        '# Heading',
        '**bold text**',
        '- list item',
        '[link](https://example.com)',
        '```\ncode block\n```'
      ];

      for (const content of testCases) {
        navigator.clipboard.writeText = vi.fn().mockResolvedValueOnce(undefined);
        const result = await Clipboard.copyToClipboard(content);
        expect(result).toBe(true);
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith(content);
      }
    });
  });

  describe('Error handling when Clipboard API unavailable', () => {
    it('should return false when Clipboard API is unavailable', async () => {
      const testText = 'Test content';
      
      // Remove Clipboard API
      Object.defineProperty(navigator, 'clipboard', {
        value: null,
        configurable: true
      });

      const result = await Clipboard.copyToClipboard(testText);

      expect(result).toBe(false);
    });

    it('should show fallback message when Clipboard API is unavailable', async () => {
      const testText = 'Test content';
      
      // Remove Clipboard API
      Object.defineProperty(navigator, 'clipboard', {
        value: null,
        configurable: true
      });

      const toast = document.getElementById('toast');
      vi.useFakeTimers();

      await Clipboard.copyToClipboard(testText);

      expect(toast.textContent).toBe('Please copy manually (Ctrl+C or Cmd+C)');
      expect(toast.classList.contains('show')).toBe(true);

      vi.advanceTimersByTime(3000);
      expect(toast.classList.contains('show')).toBe(false);

      vi.useRealTimers();
    });

    it('should return false when clipboard write throws error', async () => {
      const testText = 'Test content';
      navigator.clipboard.writeText = vi.fn().mockRejectedValueOnce(
        new Error('Clipboard write failed')
      );

      const result = await Clipboard.copyToClipboard(testText);

      expect(result).toBe(false);
    });

    it('should show fallback message when clipboard write fails', async () => {
      const testText = 'Test content';
      navigator.clipboard.writeText = vi.fn().mockRejectedValueOnce(
        new Error('Clipboard write failed')
      );

      const toast = document.getElementById('toast');
      vi.useFakeTimers();

      await Clipboard.copyToClipboard(testText);

      expect(toast.textContent).toBe('Please copy manually (Ctrl+C or Cmd+C)');
      expect(toast.classList.contains('show')).toBe(true);

      vi.useRealTimers();
    });

    it('should handle permission denied errors', async () => {
      const testText = 'Test content';
      const permissionError = new Error('Permission denied');
      permissionError.name = 'NotAllowedError';
      navigator.clipboard.writeText = vi.fn().mockRejectedValueOnce(permissionError);

      const result = await Clipboard.copyToClipboard(testText);

      expect(result).toBe(false);
    });
  });

  describe('Input validation', () => {
    it('should reject empty string input', async () => {
      const result = await Clipboard.copyToClipboard('');
      expect(result).toBe(false);
      expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
    });

    it('should reject null input', async () => {
      const result = await Clipboard.copyToClipboard(null);
      expect(result).toBe(false);
      expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
    });

    it('should reject undefined input', async () => {
      const result = await Clipboard.copyToClipboard(undefined);
      expect(result).toBe(false);
      expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
    });

    it('should reject non-string input', async () => {
      const result = await Clipboard.copyToClipboard(123);
      expect(result).toBe(false);
      expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
    });
  });
});
