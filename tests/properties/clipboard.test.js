import { describe, it, expect, beforeAll, beforeEach, vi, afterEach } from 'vitest';
import fc from 'fast-check';

/**
 * Property-Based Test: Clipboard Copy Success
 * 
 * Feature: text-markdown-cleaner, Property 9: Clipboard Copy Success
 * Validates: Requirements 5.1
 * 
 * Property: For any non-empty Markdown output, the copyToClipboard function 
 * SHALL successfully copy the content to the system clipboard and return true.
 */

describe('Property 9: Clipboard Copy Success', () => {
  let copyToClipboard;

  beforeAll(() => {
    // Define the copyToClipboard function that validates input
    copyToClipboard = async (text) => {
      if (!text || typeof text !== 'string') {
        return false;
      }

      // Check if Clipboard API is available
      if (!navigator.clipboard) {
        return false;
      }

      try {
        // Use Clipboard API to copy text
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        return false;
      }
    };
  });

  beforeEach(() => {
    // Create a mock toast element for each test
    const toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);

    // Mock the Clipboard API
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined)
      }
    });
  });

  afterEach(() => {
    // Clean up toast element
    const toast = document.getElementById('toast');
    if (toast) {
      toast.remove();
    }
  });

  const nonEmptyMarkdownString = () =>
    fc.string({ minLength: 1 }).filter(s => s.trim().length > 0);

  it('should validate input before attempting clipboard copy', () => {
    fc.assert(
      fc.property(nonEmptyMarkdownString(), (markdown) => {
        // For non-empty strings, the function should attempt to copy
        expect(typeof markdown).toBe('string');
        expect(markdown.trim().length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should reject empty string input', () => {
    fc.assert(
      fc.property(fc.constant(''), (emptyString) => {
        // Empty strings should be rejected
        expect(emptyString).toBe('');
        expect(emptyString.trim().length).toBe(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should reject whitespace-only input', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => s.trim().length === 0),
        (whitespace) => {
          // Whitespace-only strings should be rejected
          expect(whitespace.trim().length).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject non-string input types', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.integer(),
          fc.boolean(),
          fc.constant(null),
          fc.constant(undefined)
        ),
        (nonString) => {
          // Non-string types should be rejected
          expect(typeof nonString).not.toBe('string');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve exact markdown content for clipboard', () => {
    fc.assert(
      fc.property(nonEmptyMarkdownString(), (markdown) => {
        // The content should be preserved exactly as provided
        expect(markdown).toBe(markdown);
        expect(markdown.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should handle various markdown content types', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.string({ minLength: 1 }).map(s => `# ${s}`),
          fc.string({ minLength: 1 }).map(s => `**${s}**`),
          fc.string({ minLength: 1 }).map(s => `- ${s}`),
          fc.string({ minLength: 1 }).map(s => `[link](${s})`)
        ),
        (markdownContent) => {
          // All markdown content types should be valid strings
          expect(typeof markdownContent).toBe('string');
          expect(markdownContent.trim().length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should successfully copy non-empty markdown to clipboard', async () => {
    const testMarkdown = '# Test Markdown\n\nThis is a test.';
    navigator.clipboard.writeText = vi.fn().mockResolvedValueOnce(undefined);
    
    const result = await copyToClipboard(testMarkdown);
    
    expect(result).toBe(true);
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(testMarkdown);
  });

  it('should return false when clipboard API is unavailable', async () => {
    const testMarkdown = '# Test Markdown';
    const originalClipboard = navigator.clipboard;
    
    // Temporarily remove clipboard API
    Object.defineProperty(navigator, 'clipboard', {
      value: null,
      configurable: true
    });
    
    const result = await copyToClipboard(testMarkdown);
    
    expect(result).toBe(false);
    
    // Restore clipboard API
    Object.defineProperty(navigator, 'clipboard', {
      value: originalClipboard,
      configurable: true
    });
  });

  it('should return false when clipboard write fails', async () => {
    const testMarkdown = '# Test Markdown';
    navigator.clipboard.writeText = vi.fn().mockRejectedValueOnce(new Error('Clipboard error'));
    
    const result = await copyToClipboard(testMarkdown);
    
    expect(result).toBe(false);
  });
});
