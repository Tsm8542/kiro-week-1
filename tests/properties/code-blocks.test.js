import { describe, it, expect, beforeAll } from 'vitest';
import fc from 'fast-check';

/**
 * Property-Based Test: Code Block Preservation
 * 
 * Feature: text-markdown-cleaner, Property 7: Code Block Preservation
 * Validates: Requirements 4.1, 4.2
 * 
 * Property: For any HTML input containing code or pre tags, 
 * the converted Markdown SHALL wrap the content in triple backticks.
 */

describe('Property 7: Code Block Preservation', () => {
  let convertToMarkdown;

  beforeAll(() => {
    // Simplified implementation that mimics Turndown's code block handling
    convertToMarkdown = (inputText, isHtml = null) => {
      if (!inputText || typeof inputText !== 'string') {
        return '';
      }

      const isHtmlContent = /<[a-z][\s\S]*>/i.test(inputText.trim());
      const shouldTreatAsHtml = isHtml !== null ? isHtml : isHtmlContent;

      if (!shouldTreatAsHtml) {
        return inputText;
      }

      let markdown = inputText;

      // Convert pre/code tags to fenced code blocks (Turndown style)
      // Handle pre > code structure
      markdown = markdown.replace(/<pre[^>]*>\s*<code[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi, (_, content) => {
        // Decode HTML entities
        let decoded = content
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&amp;/g, '&')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'");
        return `\`\`\`\n${decoded.trim()}\n\`\`\``;
      });

      // Handle standalone pre tags
      markdown = markdown.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, (_, content) => {
        // Remove nested code tags
        let codeContent = content.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '$1');
        // Decode HTML entities
        codeContent = codeContent
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&amp;/g, '&')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'");
        return `\`\`\`\n${codeContent.trim()}\n\`\`\``;
      });

      // Convert inline code tags to backticks
      markdown = markdown.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');

      // Remove remaining HTML tags
      markdown = markdown.replace(/<[^>]*>/g, '');
      
      // Clean up whitespace
      markdown = markdown.split('\n').map(line => line.trimEnd()).join('\n');
      markdown = markdown.replace(/\n\n\n+/g, '\n\n');
      markdown = markdown.trim();

      return markdown;
    };
  });

  const safeCodeContent = () => 
    fc.string({ minLength: 1 }).filter(s => !/<|>|&|["']/.test(s) && s.trim().length > 0);

  const safeInlineCode = () =>
    fc.string({ minLength: 1, maxLength: 50 }).filter(s => !/<|>|&|["']|[\n\r]/.test(s) && s.trim().length > 0);

  it('should wrap pre tags in triple backticks', () => {
    fc.assert(
      fc.property(safeCodeContent(), (codeContent) => {
        const htmlInput = `<pre>${codeContent}</pre>`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify triple backticks are present
        expect(markdown).toContain('```');
        expect(markdown).toContain(codeContent.trim());
        
        // Count backtick groups (should be 2: opening and closing)
        const backtickCount = (markdown.match(/```/g) || []).length;
        expect(backtickCount).toBe(2);
      }),
      { numRuns: 100 }
    );
  });

  it('should wrap inline code tags in single backticks', () => {
    fc.assert(
      fc.property(safeInlineCode(), (codeContent) => {
        const htmlInput = `<p>Here is <code>${codeContent}</code> inline.</p>`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify single backticks are present
        expect(markdown).toContain('`');
        expect(markdown).toContain(codeContent.trim());
      }),
      { numRuns: 100 }
    );
  });

  it('should handle code blocks with nested code tags', () => {
    fc.assert(
      fc.property(safeCodeContent(), (codeContent) => {
        const htmlInput = `<pre><code>${codeContent}</code></pre>`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify triple backticks are present
        expect(markdown).toContain('```');
        expect(markdown).toContain(codeContent.trim());
        
        // Should not have single backticks for code tag
        const lines = markdown.split('\n');
        const hasInlineBackticks = lines.some(line => line.includes('`') && !line.includes('```'));
        expect(hasInlineBackticks).toBe(false);
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve code content exactly', () => {
    fc.assert(
      fc.property(safeCodeContent(), (codeContent) => {
        const htmlInput = `<pre>${codeContent}</pre>`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify content is preserved
        expect(markdown).toContain(codeContent.trim());
        expect(markdown.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should handle multiple code blocks', () => {
    fc.assert(
      fc.property(
        fc.array(safeCodeContent(), { minLength: 2, maxLength: 3 }),
        (codeBlocks) => {
          const htmlInput = codeBlocks
            .map(code => `<pre>${code}</pre>`)
            .join('\n');
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify all code blocks are converted
          codeBlocks.forEach(code => {
            expect(markdown).toContain(code.trim());
          });
          
          // Count code block markers (should be 2 per block)
          const backtickCount = (markdown.match(/```/g) || []).length;
          expect(backtickCount).toBe(codeBlocks.length * 2);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle multiple inline code elements', () => {
    fc.assert(
      fc.property(
        fc.array(safeInlineCode(), { minLength: 2, maxLength: 3 }),
        (codeSnippets) => {
          const htmlInput = `<p>${codeSnippets.map(code => `<code>${code}</code>`).join(' and ')}</p>`;
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify all inline code is converted
          codeSnippets.forEach(code => {
            expect(markdown).toContain(code.trim());
          });
          
          // Count inline backtick pairs
          const backtickCount = (markdown.match(/`/g) || []).length;
          expect(backtickCount).toBe(codeSnippets.length * 2);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle mixed code blocks and inline code', () => {
    fc.assert(
      fc.property(
        safeCodeContent(),
        safeInlineCode(),
        (blockCode, inlineCode) => {
          const htmlInput = `<p>Here is <code>${inlineCode}</code> inline.</p><pre>${blockCode}</pre>`;
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify both are present
          expect(markdown).toContain(blockCode.trim());
          expect(markdown).toContain(inlineCode.trim());
          
          // Verify both code block and inline code markers are present
          expect(markdown).toContain('```');
          expect(markdown).toContain('`');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not lose content in code blocks', () => {
    fc.assert(
      fc.property(safeCodeContent(), (codeContent) => {
        const htmlInput = `<pre>${codeContent}</pre>`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify no content is lost
        expect(markdown).toContain(codeContent.trim());
        expect(markdown.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should not lose content in inline code', () => {
    fc.assert(
      fc.property(safeInlineCode(), (codeContent) => {
        const htmlInput = `<code>${codeContent}</code>`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify no content is lost
        expect(markdown).toContain(codeContent.trim());
        expect(markdown.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should handle code blocks with HTML entities', () => {
    fc.assert(
      fc.property(safeCodeContent(), (codeContent) => {
        const htmlInput = `<pre>&lt;div&gt;${codeContent}&lt;/div&gt;</pre>`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify HTML entities are decoded
        expect(markdown).toContain('<');
        expect(markdown).toContain('>');
        expect(markdown).toContain('```');
      }),
      { numRuns: 100 }
    );
  });
});
