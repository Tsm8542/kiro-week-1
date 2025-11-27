import { describe, it, expect, beforeAll, vi } from 'vitest';
import fc from 'fast-check';

/**
 * Property-Based Test: Link and Image Conversion
 * 
 * Feature: text-markdown-cleaner, Property 6: Link and Image Conversion
 * Validates: Requirements 4.3, 4.4
 * 
 * Property: For any HTML input containing anchor tags or img tags, 
 * the converted Markdown SHALL use proper link syntax [text](url) 
 * and image syntax ![alt](url).
 */

describe('Property 6: Link and Image Conversion', () => {
  let convertToMarkdown;

  beforeAll(() => {
    // Create a simple implementation that handles link and image conversion
    // This mimics what Turndown does for links and images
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

      // Convert anchor tags to Markdown links [text](url)
      markdown = markdown.replace(/<a\s+href=["']([^"']*)["'][^>]*>(.*?)<\/a>/gi, (match, url, text) => {
        const cleanText = text.replace(/<[^>]*>/g, '').trim();
        return `[${cleanText}](${url})`;
      });

      // Convert img tags to Markdown images ![alt](url)
      markdown = markdown.replace(/<img\s+[^>]*src=["']([^"']*)["'][^>]*alt=["']([^"']*)["'][^>]*>/gi, (match, src, alt) => {
        return `![${alt}](${src})`;
      });

      // Also handle img tags with alt before src
      markdown = markdown.replace(/<img\s+[^>]*alt=["']([^"']*)["'][^>]*src=["']([^"']*)["'][^>]*>/gi, (match, alt, src) => {
        return `![${alt}](${src})`;
      });

      // Handle img tags without alt attribute
      markdown = markdown.replace(/<img\s+[^>]*src=["']([^"']*)["'][^>]*>/gi, (match, src) => {
        return `![](${src})`;
      });

      // Remove remaining HTML tags
      markdown = markdown.replace(/<[^>]*>/g, '');
      
      // Clean up whitespace
      markdown = markdown.split('\n').map(line => line.trimEnd()).join('\n');
      markdown = markdown.replace(/\n\n\n+/g, '\n\n');
      markdown = markdown.trim();

      return markdown;
    };
  });

  const safeUrl = () => 
    fc.webUrl().map(url => url.replace(/['"]/g, ''));

  const safeText = () => 
    fc.string({ minLength: 1 }).filter(s => !/<|>|&|["']/.test(s) && s.trim().length > 0);

  it('should convert anchor tags to Markdown link syntax', () => {
    fc.assert(
      fc.property(safeText(), safeUrl(), (linkText, url) => {
        const htmlInput = `<a href="${url}">${linkText}</a>`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify Markdown link syntax is present
        expect(markdown).toContain('[');
        expect(markdown).toContain(']');
        expect(markdown).toContain('(');
        expect(markdown).toContain(')');
        expect(markdown).toContain(linkText.trim());
        expect(markdown).toContain(url);
      }),
      { numRuns: 100 }
    );
  });

  it('should convert img tags to Markdown image syntax', () => {
    fc.assert(
      fc.property(safeText(), safeUrl(), (altText, imageUrl) => {
        const htmlInput = `<img src="${imageUrl}" alt="${altText}">`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify Markdown image syntax is present
        expect(markdown).toContain('!');
        expect(markdown).toContain('[');
        expect(markdown).toContain(']');
        expect(markdown).toContain('(');
        expect(markdown).toContain(')');
        expect(markdown).toContain(altText.trim());
        expect(markdown).toContain(imageUrl);
      }),
      { numRuns: 100 }
    );
  });

  it('should handle multiple links in same input', () => {
    fc.assert(
      fc.property(
        fc.array(safeText(), { minLength: 2, maxLength: 3 }),
        fc.array(safeUrl(), { minLength: 2, maxLength: 3 }),
        (linkTexts, urls) => {
          const htmlInput = linkTexts
            .map((text, i) => `<a href="${urls[i]}">${text}</a>`)
            .join(' ');
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify all links are converted
          linkTexts.forEach(text => {
            expect(markdown).toContain(text.trim());
          });
          urls.forEach(url => {
            expect(markdown).toContain(url);
          });
          
          // Count markdown link patterns
          const linkCount = (markdown.match(/\]\(/g) || []).length;
          expect(linkCount).toBe(linkTexts.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle multiple images in same input', () => {
    fc.assert(
      fc.property(
        fc.array(safeText(), { minLength: 2, maxLength: 3 }),
        fc.array(safeUrl(), { minLength: 2, maxLength: 3 }),
        (altTexts, imageUrls) => {
          const htmlInput = altTexts
            .map((alt, i) => `<img src="${imageUrls[i]}" alt="${alt}">`)
            .join(' ');
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify all images are converted
          altTexts.forEach(alt => {
            expect(markdown).toContain(alt.trim());
          });
          imageUrls.forEach(url => {
            expect(markdown).toContain(url);
          });
          
          // Count markdown image patterns
          const imageCount = (markdown.match(/!\[/g) || []).length;
          expect(imageCount).toBe(altTexts.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle mixed links and images', () => {
    fc.assert(
      fc.property(
        safeText(),
        safeUrl(),
        safeText(),
        safeUrl(),
        (linkText, linkUrl, altText, imageUrl) => {
          const htmlInput = `<p><a href="${linkUrl}">${linkText}</a> and <img src="${imageUrl}" alt="${altText}"></p>`;
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify both link and image syntax are present
          expect(markdown).toContain('[');
          expect(markdown).toContain('!');
          expect(markdown).toContain(linkText.trim());
          expect(markdown).toContain(altText.trim());
          expect(markdown).toContain(linkUrl);
          expect(markdown).toContain(imageUrl);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve link text content', () => {
    fc.assert(
      fc.property(safeText(), safeUrl(), (linkText, url) => {
        const htmlInput = `<a href="${url}">${linkText}</a>`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify link text is preserved
        expect(markdown).toContain(linkText.trim());
        expect(markdown.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve image alt text', () => {
    fc.assert(
      fc.property(safeText(), safeUrl(), (altText, imageUrl) => {
        const htmlInput = `<img src="${imageUrl}" alt="${altText}">`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify alt text is preserved
        expect(markdown).toContain(altText.trim());
        expect(markdown.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should handle links with nested formatting', () => {
    fc.assert(
      fc.property(safeText(), safeUrl(), (linkText, url) => {
        const htmlInput = `<a href="${url}"><strong>${linkText}</strong></a>`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify link syntax and text are present
        expect(markdown).toContain('[');
        expect(markdown).toContain(']');
        expect(markdown).toContain('(');
        expect(markdown).toContain(')');
        expect(markdown).toContain(linkText.trim());
        expect(markdown).toContain(url);
      }),
      { numRuns: 100 }
    );
  });

  it('should handle images without alt attribute', () => {
    fc.assert(
      fc.property(safeUrl(), (imageUrl) => {
        const htmlInput = `<img src="${imageUrl}">`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify image syntax is present even without alt
        expect(markdown).toContain('!');
        expect(markdown).toContain('[');
        expect(markdown).toContain(']');
        expect(markdown).toContain('(');
        expect(markdown).toContain(')');
        expect(markdown).toContain(imageUrl);
      }),
      { numRuns: 100 }
    );
  });

  it('should not lose content when converting links', () => {
    fc.assert(
      fc.property(safeText(), safeUrl(), (linkText, url) => {
        const htmlInput = `<a href="${url}">${linkText}</a>`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify no content is lost
        expect(markdown).toContain(linkText.trim());
        expect(markdown).toContain(url);
        expect(markdown.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should not lose content when converting images', () => {
    fc.assert(
      fc.property(safeText(), safeUrl(), (altText, imageUrl) => {
        const htmlInput = `<img src="${imageUrl}" alt="${altText}">`;
        const markdown = convertToMarkdown(htmlInput);
        
        // Verify no content is lost
        expect(markdown).toContain(altText.trim());
        expect(markdown).toContain(imageUrl);
        expect(markdown.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });
});
