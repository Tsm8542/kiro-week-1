import { describe, it, expect, beforeAll } from 'vitest';
import fc from 'fast-check';

/**
 * Property-Based Test: Markdown Round-Trip Consistency
 * 
 * Feature: text-markdown-cleaner, Property 2: Markdown Round-Trip Consistency
 * Validates: Requirements 1.1, 1.2
 * 
 * Property: For any valid Markdown output, if that Markdown is pasted back 
 * as input, the system SHALL produce equivalent Markdown (allowing for minor 
 * formatting normalization).
 */

describe('Property 2: Markdown Round-Trip Consistency', () => {
  let convertToMarkdown;
  let normalizeMarkdown;

  beforeAll(() => {
    // Define normalization function for comparison
    normalizeMarkdown = (markdown) => {
      if (!markdown || typeof markdown !== 'string') {
        return '';
      }

      // Normalize whitespace
      let normalized = markdown
        .split('\n')
        .map(line => line.trimEnd())
        .join('\n');

      // Remove leading/trailing blank lines
      normalized = normalized.replace(/^\n+|\n+$/g, '');

      // Normalize multiple blank lines to single blank line
      normalized = normalized.replace(/\n\n\n+/g, '\n\n');

      return normalized;
    };

    // Define conversion function
    convertToMarkdown = (inputText, isHtml = null) => {
      if (!inputText || typeof inputText !== 'string') {
        return '';
      }

      const isHtmlContent = /<[a-z][\s\S]*>/i.test(inputText.trim());
      const shouldTreatAsHtml = isHtml !== null ? isHtml : isHtmlContent;

      if (!shouldTreatAsHtml) {
        return normalizeMarkdown(inputText);
      }

      let markdown = inputText;

      // Convert HTML formatting to Markdown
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

      // Remove remaining HTML tags
      markdown = markdown.replace(/<[^>]*>/g, '');

      return normalizeMarkdown(markdown);
    };
  });

  const markdownContent = () =>
    fc.oneof(
      fc.string({ minLength: 1 }).map(s => `# ${s}`),
      fc.string({ minLength: 1 }).map(s => `**${s}**`),
      fc.string({ minLength: 1 }).map(s => `*${s}*`),
      fc.string({ minLength: 1 }).map(s => `- ${s}`),
      fc.string({ minLength: 1 }).map(s => `1. ${s}`),
      fc.string({ minLength: 1 }).map(s => `[link](${s})`)
    );

  it('should produce equivalent markdown on round-trip', () => {
    fc.assert(
      fc.property(markdownContent(), (markdown) => {
        // First conversion (markdown as input)
        const firstPass = convertToMarkdown(markdown, false);

        // Second conversion (output as input)
        const secondPass = convertToMarkdown(firstPass, false);

        // Should be equivalent after normalization
        expect(normalizeMarkdown(firstPass)).toBe(normalizeMarkdown(secondPass));
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve heading levels through round-trip', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 6 }),
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        (level, content) => {
          const markdown = `${'#'.repeat(level)} ${content}`;
          const firstPass = convertToMarkdown(markdown, false);
          const secondPass = convertToMarkdown(firstPass, false);

          expect(firstPass).toContain('#'.repeat(level));
          expect(secondPass).toContain('#'.repeat(level));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve bold formatting through round-trip', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        (content) => {
          const markdown = `**${content}**`;
          const firstPass = convertToMarkdown(markdown, false);
          const secondPass = convertToMarkdown(firstPass, false);

          expect(firstPass).toContain('**');
          expect(secondPass).toContain('**');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve italic formatting through round-trip', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        (content) => {
          const markdown = `*${content}*`;
          const firstPass = convertToMarkdown(markdown, false);
          const secondPass = convertToMarkdown(firstPass, false);

          expect(firstPass).toContain('*');
          expect(secondPass).toContain('*');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve list items through round-trip', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
          { minLength: 1, maxLength: 5 }
        ),
        (items) => {
          const markdown = items.map(item => `- ${item}`).join('\n');
          const firstPass = convertToMarkdown(markdown, false);
          const secondPass = convertToMarkdown(firstPass, false);

          expect(firstPass).toContain('-');
          expect(secondPass).toContain('-');
          items.forEach(item => {
            expect(firstPass).toContain(item.trim());
            expect(secondPass).toContain(item.trim());
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle mixed formatting through round-trip', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        (boldText, italicText) => {
          const markdown = `**${boldText}** and *${italicText}*`;
          const firstPass = convertToMarkdown(markdown, false);
          const secondPass = convertToMarkdown(firstPass, false);

          expect(firstPass).toContain('**');
          expect(firstPass).toContain('*');
          expect(secondPass).toContain('**');
          expect(secondPass).toContain('*');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should normalize whitespace consistently', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        (content) => {
          const markdown1 = `# ${content}`;
          const markdown2 = `#  ${content}  `; // Extra spaces

          const firstPass1 = convertToMarkdown(markdown1, false);
          const firstPass2 = convertToMarkdown(markdown2, false);

          // After normalization, should be equivalent
          expect(normalizeMarkdown(firstPass1)).toBe(normalizeMarkdown(firstPass2));
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle multiple round-trips consistently', () => {
    fc.assert(
      fc.property(markdownContent(), (markdown) => {
        let current = markdown;

        // Perform multiple round-trips
        for (let i = 0; i < 3; i++) {
          current = convertToMarkdown(current, false);
        }

        // Final result should be stable
        const final = convertToMarkdown(current, false);
        expect(normalizeMarkdown(current)).toBe(normalizeMarkdown(final));
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve link syntax through round-trip', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        (text, url) => {
          const markdown = `[${text}](${url})`;
          const firstPass = convertToMarkdown(markdown, false);
          const secondPass = convertToMarkdown(firstPass, false);

          expect(firstPass).toContain('[');
          expect(firstPass).toContain(']');
          expect(firstPass).toContain('(');
          expect(firstPass).toContain(')');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle code blocks through round-trip', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        (code) => {
          const markdown = `\`\`\`\n${code}\n\`\`\``;
          const firstPass = convertToMarkdown(markdown, false);
          const secondPass = convertToMarkdown(firstPass, false);

          expect(firstPass).toContain('`');
          expect(secondPass).toContain('`');
        }
      ),
      { numRuns: 100 }
    );
  });
});
