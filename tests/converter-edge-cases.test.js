import { describe, it, expect, beforeAll, vi } from 'vitest';

/**
 * Unit Tests: Converter Edge Cases
 * 
 * Tests for edge case handling in the converter module.
 * Validates Requirements 2.2, 8.2, 8.3
 */

describe('Converter Edge Cases', () => {
  let Converter;

  beforeAll(() => {
    // Mock TurndownService
    global.TurndownService = class {
      constructor(options) {
        this.options = options;
      }
      turndown(html) {
        // Simple mock implementation for testing
        let markdown = html;
        
        // Convert basic HTML tags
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
        
        // Convert lists
        markdown = markdown.replace(/<ul>(.*?)<\/ul>/gis, (match, content) => {
          const items = content.match(/<li>(.*?)<\/li>/gi) || [];
          return items.map(item => {
            const text = item.replace(/<\/?li>/gi, '').trim();
            return `- ${text}`;
          }).join('\n');
        });
        
        markdown = markdown.replace(/<ol>(.*?)<\/ol>/gis, (match, content) => {
          const items = content.match(/<li>(.*?)<\/li>/gi) || [];
          return items.map((item, index) => {
            const text = item.replace(/<\/?li>/gi, '').trim();
            return `${index + 1}. ${text}`;
          }).join('\n');
        });
        
        // Convert code blocks
        markdown = markdown.replace(/<code>(.*?)<\/code>/gi, '`$1`');
        markdown = markdown.replace(/<pre>(.*?)<\/pre>/gis, '```\n$1\n```');
        
        // Convert paragraphs
        markdown = markdown.replace(/<p>(.*?)<\/p>/gi, '$1');
        
        // Remove remaining HTML tags
        markdown = markdown.replace(/<[^>]*>/g, '');
        
        return markdown;
      }
    };

    // Mock DOMPurify
    global.DOMPurify = {
      sanitize: (html) => {
        // Simple mock: remove script tags and event handlers
        let sanitized = html;
        sanitized = sanitized.replace(/<script[^>]*>.*?<\/script>/gis, '');
        sanitized = sanitized.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
        sanitized = sanitized.replace(/on\w+\s*=\s*[^\s>]*/gi, '');
        return sanitized;
      }
    };

    // Load the converter module
    const converterCode = `
      const Converter = (() => {
        const turndownService = new TurndownService({
          headingStyle: 'atx',
          hr: '---',
          bulletListMarker: '-',
          codeBlockStyle: 'fenced',
          emDelimiter: '*'
        });

        const isHtmlContent = (text) => {
          const htmlPattern = /<[a-z][\\s\\S]*>/i;
          return htmlPattern.test(text.trim());
        };

        const sanitizeHtml = (htmlString) => {
          if (typeof DOMPurify === 'undefined') {
            console.warn('DOMPurify not loaded, returning unsanitized HTML');
            return htmlString;
          }
          return DOMPurify.sanitize(htmlString);
        };

        const cleanMarkdown = (markdownString) => {
          if (!markdownString) return '';

          let cleaned = markdownString
            .split('\\n')
            .map(line => line.trimEnd())
            .join('\\n');

          cleaned = cleaned.replace(/\\n\\n\\n+/g, '\\n\\n');
          cleaned = cleaned.trim();

          return cleaned;
        };

        const convertToMarkdown = (inputText, isHtml = null) => {
          if (!inputText || typeof inputText !== 'string') {
            return '';
          }

          const shouldTreatAsHtml = isHtml !== null ? isHtml : isHtmlContent(inputText);

          let markdown = '';

          if (shouldTreatAsHtml) {
            const sanitized = sanitizeHtml(inputText);
            
            if (typeof TurndownService === 'undefined') {
              console.warn('Turndown not loaded, returning sanitized HTML');
              return sanitized;
            }
            
            markdown = turndownService.turndown(sanitized);
          } else {
            markdown = inputText;
          }

          return cleanMarkdown(markdown);
        };

        return {
          convertToMarkdown,
          sanitizeHtml,
          cleanMarkdown,
          isHtmlContent
        };
      })();
    `;

    eval(converterCode);
    Converter = global.Converter;
  });

  describe('Empty Input Handling', () => {
    it('should return empty string for null input', () => {
      const result = Converter.convertToMarkdown(null);
      expect(result).toBe('');
    });

    it('should return empty string for undefined input', () => {
      const result = Converter.convertToMarkdown(undefined);
      expect(result).toBe('');
    });

    it('should return empty string for empty string input', () => {
      const result = Converter.convertToMarkdown('');
      expect(result).toBe('');
    });

    it('should return empty string for non-string input', () => {
      const result = Converter.convertToMarkdown(123);
      expect(result).toBe('');
    });

    it('should return empty string for object input', () => {
      const result = Converter.convertToMarkdown({});
      expect(result).toBe('');
    });

    it('should return empty string for array input', () => {
      const result = Converter.convertToMarkdown([]);
      expect(result).toBe('');
    });
  });

  describe('Whitespace-Only Input', () => {
    it('should return empty string for space-only input', () => {
      const result = Converter.convertToMarkdown('   ');
      expect(result).toBe('');
    });

    it('should return empty string for tab-only input', () => {
      const result = Converter.convertToMarkdown('\t\t\t');
      expect(result).toBe('');
    });

    it('should return empty string for newline-only input', () => {
      const result = Converter.convertToMarkdown('\n\n\n');
      expect(result).toBe('');
    });

    it('should return empty string for mixed whitespace input', () => {
      const result = Converter.convertToMarkdown('  \t\n  \n\t  ');
      expect(result).toBe('');
    });

    it('should return empty string for whitespace-only HTML', () => {
      const result = Converter.convertToMarkdown('<p>   </p>', true);
      expect(result).toBe('');
    });
  });

  describe('Malformed HTML', () => {
    it('should handle unclosed tags', () => {
      const result = Converter.convertToMarkdown('<p>This is unclosed');
      expect(result).toBeTruthy();
      expect(result).toContain('This is unclosed');
    });

    it('should handle mismatched tags', () => {
      const result = Converter.convertToMarkdown('<p>Text</div>');
      expect(result).toBeTruthy();
      expect(result).toContain('Text');
    });

    it('should handle nested unclosed tags', () => {
      const result = Converter.convertToMarkdown('<div><p>Nested</div>');
      expect(result).toBeTruthy();
      expect(result).toContain('Nested');
    });

    it('should handle empty tags', () => {
      const result = Converter.convertToMarkdown('<p></p><p></p>');
      expect(result).toBe('');
    });

    it('should handle self-closing tags', () => {
      const result = Converter.convertToMarkdown('<br/><hr/>');
      expect(typeof result).toBe('string');
    });

    it('should handle malformed attributes', () => {
      const result = Converter.convertToMarkdown('<p class="test" id=>Content</p>');
      expect(result).toContain('Content');
    });

    it('should handle duplicate closing tags', () => {
      const result = Converter.convertToMarkdown('<p>Text</p></p>');
      expect(result).toContain('Text');
    });

    it('should handle invalid tag names', () => {
      const result = Converter.convertToMarkdown('<123>Invalid</123>');
      expect(typeof result).toBe('string');
    });
  });

  describe('Mixed Content', () => {
    it('should handle lists with paragraphs', () => {
      const html = '<p>Intro</p><ul><li>Item 1</li><li>Item 2</li></ul><p>Outro</p>';
      const result = Converter.convertToMarkdown(html, true);
      expect(result).toContain('Intro');
      expect(result).toContain('-');
      expect(result).toContain('Item 1');
      expect(result).toContain('Item 2');
      expect(result).toContain('Outro');
    });

    it('should handle code blocks with paragraphs', () => {
      const html = '<p>Before code</p><pre><code>const x = 1;</code></pre><p>After code</p>';
      const result = Converter.convertToMarkdown(html, true);
      expect(result).toContain('Before code');
      expect(result).toContain('```');
      expect(result).toContain('const x = 1;');
      expect(result).toContain('After code');
    });

    it('should handle lists with code blocks', () => {
      const html = '<ul><li>Item 1</li><li><code>code</code></li></ul>';
      const result = Converter.convertToMarkdown(html, true);
      expect(result).toContain('-');
      expect(result).toContain('Item 1');
      expect(result).toContain('`');
    });

    it('should handle paragraphs with inline code', () => {
      const html = '<p>This is <code>inline code</code> in a paragraph</p>';
      const result = Converter.convertToMarkdown(html, true);
      expect(result).toContain('inline code');
      expect(result).toContain('`');
    });

    it('should handle multiple paragraphs with formatting', () => {
      const html = '<p><strong>Bold</strong> text</p><p><em>Italic</em> text</p>';
      const result = Converter.convertToMarkdown(html, true);
      expect(result).toContain('**Bold**');
      expect(result).toContain('*Italic*');
    });

    it('should handle nested lists with paragraphs', () => {
      const html = '<p>Start</p><ul><li>Item 1<ul><li>Nested</li></ul></li></ul><p>End</p>';
      const result = Converter.convertToMarkdown(html, true);
      expect(result).toContain('Start');
      expect(result).toContain('-');
      expect(result).toContain('Item 1');
      expect(result).toContain('Nested');
      expect(result).toContain('End');
    });

    it('should handle ordered lists with paragraphs', () => {
      const html = '<p>Instructions:</p><ol><li>Step 1</li><li>Step 2</li></ol><p>Done</p>';
      const result = Converter.convertToMarkdown(html, true);
      expect(result).toContain('Instructions:');
      expect(result).toMatch(/\d+\./);
      expect(result).toContain('Step 1');
      expect(result).toContain('Step 2');
      expect(result).toContain('Done');
    });

    it('should handle headings with lists and paragraphs', () => {
      const html = '<h2>Title</h2><p>Intro</p><ul><li>Item</li></ul><p>Outro</p>';
      const result = Converter.convertToMarkdown(html, true);
      expect(result).toContain('##');
      expect(result).toContain('Title');
      expect(result).toContain('Intro');
      expect(result).toContain('-');
      expect(result).toContain('Item');
      expect(result).toContain('Outro');
    });

    it('should handle complex mixed content', () => {
      const html = `
        <h1>Main Title</h1>
        <p>Introduction paragraph</p>
        <h2>Section 1</h2>
        <p>Section content with <strong>bold</strong> and <em>italic</em></p>
        <ul>
          <li>List item 1</li>
          <li>List item 2</li>
        </ul>
        <p>More content</p>
        <pre><code>code block</code></pre>
        <p>Final paragraph</p>
      `;
      const result = Converter.convertToMarkdown(html, true);
      expect(result).toContain('#');
      expect(result).toContain('Main Title');
      expect(result).toContain('Introduction');
      expect(result).toContain('**bold**');
      expect(result).toContain('*italic*');
      expect(result).toContain('-');
      expect(result).toContain('```');
      expect(result).toContain('code block');
    });
  });

  describe('Excessive Whitespace Handling', () => {
    it('should remove excessive blank lines', () => {
      const result = Converter.cleanMarkdown('Line 1\n\n\n\nLine 2');
      expect(result).toBe('Line 1\n\nLine 2');
    });

    it('should trim leading whitespace', () => {
      const result = Converter.cleanMarkdown('   \n\nContent');
      expect(result).toBe('Content');
    });

    it('should trim trailing whitespace', () => {
      const result = Converter.cleanMarkdown('Content\n\n   ');
      expect(result).toBe('Content');
    });

    it('should remove trailing spaces from lines', () => {
      const result = Converter.cleanMarkdown('Line 1   \nLine 2   ');
      expect(result).toBe('Line 1\nLine 2');
    });

    it('should preserve single blank lines between content', () => {
      const result = Converter.cleanMarkdown('Para 1\n\nPara 2');
      expect(result).toBe('Para 1\n\nPara 2');
    });
  });

  describe('HTML Detection', () => {
    it('should detect HTML with opening tag', () => {
      const result = Converter.isHtmlContent('<p>Text</p>');
      expect(result).toBe(true);
    });

    it('should detect HTML with various tags', () => {
      expect(Converter.isHtmlContent('<div>Text</div>')).toBe(true);
      expect(Converter.isHtmlContent('<span>Text</span>')).toBe(true);
      expect(Converter.isHtmlContent('<h1>Text</h1>')).toBe(true);
    });

    it('should not detect plain text as HTML', () => {
      const result = Converter.isHtmlContent('This is plain text');
      expect(result).toBe(false);
    });

    it('should not detect text with angle brackets as HTML', () => {
      const result = Converter.isHtmlContent('5 < 10 and 10 > 5');
      expect(result).toBe(false);
    });

    it('should detect HTML with attributes', () => {
      const result = Converter.isHtmlContent('<p class="test">Text</p>');
      expect(result).toBe(true);
    });

    it('should detect HTML with whitespace before tag', () => {
      const result = Converter.isHtmlContent('  <p>Text</p>');
      expect(result).toBe(true);
    });
  });

  describe('Sanitization', () => {
    it('should remove script tags', () => {
      const html = '<p>Safe</p><script>alert("xss")</script>';
      const result = Converter.sanitizeHtml(html);
      expect(result).not.toContain('script');
      expect(result).not.toContain('alert');
    });

    it('should remove event handlers', () => {
      const html = '<p onclick="alert(\'xss\')">Click me</p>';
      const result = Converter.sanitizeHtml(html);
      expect(result).not.toContain('onclick');
      expect(result).not.toContain('alert');
    });

    it('should preserve safe HTML', () => {
      const html = '<p>Safe content</p>';
      const result = Converter.sanitizeHtml(html);
      expect(result).toContain('Safe content');
    });
  });
});
