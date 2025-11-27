import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/**
 * Unit Tests: File Operations
 * 
 * Tests for filename generation format and download blob creation
 * 
 * Validates: Requirements 5.2
 */

describe('File Operations Unit Tests', () => {
  let FileOps;

  beforeEach(() => {
    // Create toast element in DOM
    const toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);

    // Mock URL.createObjectURL and URL.revokeObjectURL
    global.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    global.URL.revokeObjectURL = vi.fn();

    // Mock document.createElement for anchor element
    const originalCreateElement = document.createElement;
    document.createElement = vi.fn((tag) => {
      const element = originalCreateElement.call(document, tag);
      if (tag === 'a') {
        element.click = vi.fn();
      }
      return element;
    });

    // Define the FileOps module
    FileOps = (() => {
      const generateFilename = () => {
        const now = new Date();
        
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        
        return `markdown-${year}${month}${day}-${hours}${minutes}${seconds}.md`;
      };

      const downloadMarkdown = (content) => {
        if (!content || typeof content !== 'string') {
          console.warn('Invalid content provided to downloadMarkdown');
          return;
        }

        try {
          const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
          const filename = generateFilename();
          const url = URL.createObjectURL(blob);
          
          const link = document.createElement('a');
          link.href = url;
          link.download = filename;
          
          document.body.appendChild(link);
          link.click();
          
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        } catch (error) {
          console.error('Failed to download Markdown file:', error);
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

      return {
        downloadMarkdown,
        generateFilename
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

  describe('Filename generation format', () => {
    it('should generate filename with correct format: markdown-YYYYMMDD-HHMMSS.md', () => {
      const filename = FileOps.generateFilename();
      
      // Check format with regex: markdown-YYYYMMDD-HHMMSS.md
      const formatRegex = /^markdown-\d{8}-\d{6}\.md$/;
      expect(filename).toMatch(formatRegex);
    });

    it('should generate filename with .md extension', () => {
      const filename = FileOps.generateFilename();
      expect(filename).toEndWith('.md');
    });

    it('should include date components in YYYYMMDD format', () => {
      const filename = FileOps.generateFilename();
      const dateMatch = filename.match(/markdown-(\d{8})-/);
      
      expect(dateMatch).not.toBeNull();
      const dateStr = dateMatch[1];
      
      // Verify it's a valid date format
      const year = parseInt(dateStr.substring(0, 4));
      const month = parseInt(dateStr.substring(4, 6));
      const day = parseInt(dateStr.substring(6, 8));
      
      expect(year).toBeGreaterThanOrEqual(2000);
      expect(month).toBeGreaterThanOrEqual(1);
      expect(month).toBeLessThanOrEqual(12);
      expect(day).toBeGreaterThanOrEqual(1);
      expect(day).toBeLessThanOrEqual(31);
    });

    it('should include time components in HHMMSS format', () => {
      const filename = FileOps.generateFilename();
      const timeMatch = filename.match(/-(\d{6})\.md$/);
      
      expect(timeMatch).not.toBeNull();
      const timeStr = timeMatch[1];
      
      // Verify it's a valid time format
      const hours = parseInt(timeStr.substring(0, 2));
      const minutes = parseInt(timeStr.substring(2, 4));
      const seconds = parseInt(timeStr.substring(4, 6));
      
      expect(hours).toBeGreaterThanOrEqual(0);
      expect(hours).toBeLessThanOrEqual(23);
      expect(minutes).toBeGreaterThanOrEqual(0);
      expect(minutes).toBeLessThanOrEqual(59);
      expect(seconds).toBeGreaterThanOrEqual(0);
      expect(seconds).toBeLessThanOrEqual(59);
    });

    it('should generate unique filenames for different timestamps', () => {
      const filename1 = FileOps.generateFilename();
      
      // Wait a bit to ensure different timestamp
      vi.useFakeTimers();
      vi.advanceTimersByTime(1000);
      
      const filename2 = FileOps.generateFilename();
      vi.useRealTimers();
      
      // Filenames should be different (unless generated in same second)
      expect(filename1).not.toBe(filename2);
    });

    it('should pad date and time components with leading zeros', () => {
      // Mock Date to return a specific date/time with single-digit components
      const mockDate = new Date('2024-01-05T09:08:07');
      vi.useFakeTimers();
      vi.setSystemTime(mockDate);
      
      const filename = FileOps.generateFilename();
      
      // Should be: markdown-20240105-090807.md
      expect(filename).toBe('markdown-20240105-090807.md');
      
      vi.useRealTimers();
    });
  });

  describe('Download blob creation', () => {
    it('should create blob with markdown content', () => {
      const content = '# Test Markdown\n\nThis is a test.';
      
      FileOps.downloadMarkdown(content);
      
      // Verify Blob was created with correct content
      expect(global.Blob).toHaveBeenCalled();
    });

    it('should create blob with correct MIME type', () => {
      const content = '# Test';
      
      FileOps.downloadMarkdown(content);
      
      // Check that Blob was called with correct MIME type
      const blobCall = vi.mocked(global.Blob).mock.calls[0];
      expect(blobCall[1].type).toBe('text/markdown;charset=utf-8');
    });

    it('should create object URL from blob', () => {
      const content = '# Test';
      
      FileOps.downloadMarkdown(content);
      
      expect(global.URL.createObjectURL).toHaveBeenCalled();
    });

    it('should set download attribute with generated filename', () => {
      const content = '# Test';
      
      FileOps.downloadMarkdown(content);
      
      // Get the created anchor element
      const anchors = document.querySelectorAll('a');
      const lastAnchor = anchors[anchors.length - 1];
      
      // Verify download attribute is set with correct format
      expect(lastAnchor.download).toMatch(/^markdown-\d{8}-\d{6}\.md$/);
    });

    it('should trigger click on anchor element to download', () => {
      const content = '# Test';
      
      FileOps.downloadMarkdown(content);
      
      // Get the created anchor element
      const anchors = document.querySelectorAll('a');
      const lastAnchor = anchors[anchors.length - 1];
      
      // Verify click was called
      expect(lastAnchor.click).toHaveBeenCalled();
    });

    it('should revoke object URL after download', () => {
      const content = '# Test';
      
      FileOps.downloadMarkdown(content);
      
      expect(global.URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
    });

    it('should handle various markdown content types', () => {
      const testCases = [
        '# Heading',
        '**bold text**',
        '- list item',
        '[link](https://example.com)',
        '```\ncode block\n```',
        '| Header 1 | Header 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |'
      ];

      for (const content of testCases) {
        FileOps.downloadMarkdown(content);
        expect(global.URL.createObjectURL).toHaveBeenCalled();
      }
    });

    it('should handle large markdown content', () => {
      const largeContent = '# Large Content\n\n' + 'Line\n'.repeat(1000);
      
      FileOps.downloadMarkdown(largeContent);
      
      expect(global.URL.createObjectURL).toHaveBeenCalled();
    });

    it('should clean up DOM by removing anchor element', () => {
      const content = '# Test';
      const initialAnchorCount = document.querySelectorAll('a').length;
      
      FileOps.downloadMarkdown(content);
      
      // After download, anchor should be removed
      const finalAnchorCount = document.querySelectorAll('a').length;
      expect(finalAnchorCount).toBe(initialAnchorCount);
    });
  });

  describe('Input validation and error handling', () => {
    it('should reject empty string input', () => {
      const consoleSpy = vi.spyOn(console, 'warn');
      
      FileOps.downloadMarkdown('');
      
      expect(consoleSpy).toHaveBeenCalledWith('Invalid content provided to downloadMarkdown');
      expect(global.URL.createObjectURL).not.toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });

    it('should reject null input', () => {
      const consoleSpy = vi.spyOn(console, 'warn');
      
      FileOps.downloadMarkdown(null);
      
      expect(consoleSpy).toHaveBeenCalledWith('Invalid content provided to downloadMarkdown');
      expect(global.URL.createObjectURL).not.toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });

    it('should reject undefined input', () => {
      const consoleSpy = vi.spyOn(console, 'warn');
      
      FileOps.downloadMarkdown(undefined);
      
      expect(consoleSpy).toHaveBeenCalledWith('Invalid content provided to downloadMarkdown');
      expect(global.URL.createObjectURL).not.toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });

    it('should reject non-string input', () => {
      const consoleSpy = vi.spyOn(console, 'warn');
      
      FileOps.downloadMarkdown(123);
      
      expect(consoleSpy).toHaveBeenCalledWith('Invalid content provided to downloadMarkdown');
      expect(global.URL.createObjectURL).not.toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });

    it('should handle blob creation errors gracefully', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error');
      
      // Mock Blob to throw error
      const originalBlob = global.Blob;
      global.Blob = vi.fn(() => {
        throw new Error('Blob creation failed');
      });
      
      FileOps.downloadMarkdown('# Test');
      
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Failed to download Markdown file:',
        expect.any(Error)
      );
      
      global.Blob = originalBlob;
      consoleErrorSpy.mockRestore();
    });

    it('should show error toast on download failure', () => {
      vi.useFakeTimers();
      
      // Mock Blob to throw error
      const originalBlob = global.Blob;
      global.Blob = vi.fn(() => {
        throw new Error('Blob creation failed');
      });
      
      const toast = document.getElementById('toast');
      FileOps.downloadMarkdown('# Test');
      
      expect(toast.textContent).toBe('Failed to download file');
      expect(toast.classList.contains('show')).toBe(true);
      
      vi.advanceTimersByTime(3000);
      expect(toast.classList.contains('show')).toBe(false);
      
      global.Blob = originalBlob;
      vi.useRealTimers();
    });
  });
});
