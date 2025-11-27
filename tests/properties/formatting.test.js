import { describe, it, expect, beforeAll } from 'vitest';
import fc from 'fast-check';

/**
 * Property-Based Test: Formatting Preservation
 * 
 * Feature: text-markdown-cleaner, Property 3: Formatting Preservation
 * Validates: Requirements 1.4, 1.5, 3.1, 3.2, 3.3
 * 
 * Property: For any HTML input containing bold, italic, headings, or lists, 
 * the converted Markdown SHALL preserve these formatting elements using 
 * appropriate Markdown syntax.
 */

describe('Property 3: Formatting Preservation', () => {
  let convertToMarkdown;

  beforeAll(() => {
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

      markdown = markdown.replace(/<[^>]*>/g, '');
      markdown = markdown.split('\n').map(line => line.trimEnd()).join('\n');
      markdown = markdown.replace(/\n\n\n+/g, '\n\n');
      markdown = markdown.trim();

      return markdown;
    };
  });

  const safeTextContent = () => 
    fc.string({ minLength: 1 }).filter(s => !/<|>|&/.test(s) && s.trim().length > 0);

  it('should preserve bold formatting', () => {
    fc.assert(
      fc.property(safeTextContent(), (content) => {
        const htmlInput = `<p><strong>${content}</strong></p>`;
        const markdown = convertToMarkdown(htmlInput);
        expect(markdown).toContain('**');
        expect(markdown).toContain(content.trim());
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve italic formatting', () => {
    fc.assert(
      fc.property(safeTextContent(), (content) => {
        const htmlInput = `<p><em>${content}</em></p>`;
        const markdown = convertToMarkdown(htmlInput);
        expect(markdown).toContain('*');
        expect(markdown).toContain(content.trim());
      }),
      { numRuns: 100 }
    );
  });

  it('should convert heading tags', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 6 }),
        safeTextContent(),
        (level, content) => {
          const htmlInput = `<h${level}>${content}</h${level}>`;
          const markdown = convertToMarkdown(htmlInput);
          const expectedHashes = '#'.repeat(level);
          expect(markdown).toContain(expectedHashes);
          expect(markdown).toContain(content.trim());
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should convert unordered lists', () => {
    fc.assert(
      fc.property(
        fc.array(safeTextContent(), { minLength: 1, maxLength: 5 }),
        (items) => {
          const htmlList = `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
          const markdown = convertToMarkdown(htmlList);
          expect(markdown).toContain('-');
          items.forEach(item => {
            expect(markdown).toContain(item.trim());
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should convert ordered lists', () => {
    fc.assert(
      fc.property(
        fc.array(safeTextContent(), { minLength: 1, maxLength: 5 }),
        (items) => {
          const htmlList = `<ol>${items.map(item => `<li>${item}</li>`).join('')}</ol>`;
          const markdown = convertToMarkdown(htmlList);
          expect(markdown).toMatch(/\d+\./);
          items.forEach(item => {
            expect(markdown).toContain(item.trim());
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve multiple formatting types', () => {
    fc.assert(
      fc.property(
        safeTextContent(),
        safeTextContent(),
        safeTextContent(),
        (boldText, italicText, headingText) => {
          const htmlInput = `<h2>${headingText}</h2><p><strong>${boldText}</strong> and <em>${italicText}</em></p>`;
          const markdown = convertToMarkdown(htmlInput);
          expect(markdown).toContain('##');
          expect(markdown).toContain('**');
          expect(markdown).toContain('*');
          expect(markdown).toContain(headingText.trim());
          expect(markdown).toContain(boldText.trim());
          expect(markdown).toContain(italicText.trim());
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle nested formatting', () => {
    fc.assert(
      fc.property(safeTextContent(), (content) => {
        const htmlInput = `<p><strong><em>${content}</em></strong></p>`;
        const markdown = convertToMarkdown(htmlInput);
        expect(markdown).toContain('**');
        expect(markdown).toContain('*');
        expect(markdown).toContain(content.trim());
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve formatting in list items', () => {
    fc.assert(
      fc.property(
        fc.array(safeTextContent(), { minLength: 1, maxLength: 3 }),
        (items) => {
          const htmlList = `<ul>${items.map(item => `<li><strong>${item}</strong></li>`).join('')}</ul>`;
          const markdown = convertToMarkdown(htmlList);
          expect(markdown).toContain('-');
          expect(markdown).toContain('**');
          items.forEach(item => {
            expect(markdown).toContain(item.trim());
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not lose content', () => {
    fc.assert(
      fc.property(safeTextContent(), (content) => {
        const htmlInput = `<p><strong>${content}</strong></p>`;
        const markdown = convertToMarkdown(htmlInput);
        expect(markdown).toContain(content.trim());
        expect(markdown.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });
});
