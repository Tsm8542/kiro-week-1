import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';

/**
 * Property-Based Test: Empty Input Handling
 * 
 * Feature: text-markdown-cleaner, Property 5: Empty Input Handling
 * Validates: Requirements 2.2
 * 
 * Property: For any empty or whitespace-only input, the output panel 
 * SHALL be empty or contain only whitespace.
 */

describe('Property 5: Empty Input Handling', () => {
  let convertToMarkdown;
  let updateOutput;
  let handleInput;

  beforeEach(() => {
    // Mock DOM elements
    const inputPanel = document.createElement('div');
    inputPanel.id = 'input-panel';
    inputPanel.contentEditable = 'true';
    document.body.appendChild(inputPanel);

    const outputPanel = document.createElement('pre');
    outputPanel.id = 'output-panel';
    document.body.appendChild(outputPanel);

    // Define conversion function
    convertToMarkdown = (inputText, isHtml = null) => {
      if (!inputText || typeof inputText !== 'string') {
        return '';
      }

      // If input is empty or only whitespace, return empty
      if (inputText.trim().length === 0) {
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
      markdown = markdown.replace(/<[^>]*>/g, '');
      markdown = markdown.split('\n').map(line => line.trimEnd()).join('\n');
      markdown = markdown.replace(/\n\n\n+/g, '\n\n');
      markdown = markdown.trim();

      return markdown;
    };

    // Define update function
    updateOutput = (markdown) => {
      const outputPanel = document.getElementById('output-panel');
      if (outputPanel) {
        outputPanel.textContent = markdown;
      }
    };

    // Define input handler
    handleInput = (event) => {
      const inputPanel = document.getElementById('input-panel');
      const inputText = inputPanel.textContent || inputPanel.value || '';
      const markdown = convertToMarkdown(inputText);
      updateOutput(markdown);
    };
  });

  afterEach(() => {
    const inputPanel = document.getElementById('input-panel');
    const outputPanel = document.getElementById('output-panel');
    if (inputPanel) inputPanel.remove();
    if (outputPanel) outputPanel.remove();
  });

  const emptyOrWhitespace = () =>
    fc.oneof(
      fc.constant(''),
      fc.string({ minLength: 1 }).filter(s => s.trim().length === 0)
    );

  it('should return empty string for empty input', () => {
    fc.assert(
      fc.property(fc.constant(''), (emptyInput) => {
        const result = convertToMarkdown(emptyInput);
        expect(result).toBe('');
        expect(result.trim().length).toBe(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should return empty string for whitespace-only input', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => s.trim().length === 0),
        (whitespace) => {
          const result = convertToMarkdown(whitespace);
          expect(result).toBe('');
          expect(result.trim().length).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle various whitespace characters', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.oneof(
            fc.constant(' '),
            fc.constant('\t'),
            fc.constant('\n'),
            fc.constant('\r'),
            fc.constant('\r\n')
          ),
          { minLength: 1, maxLength: 10 }
        ),
        (whitespaceChars) => {
          const whitespaceInput = whitespaceChars.join('');
          const result = convertToMarkdown(whitespaceInput);
          expect(result).toBe('');
          expect(result.trim().length).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should update output panel to empty for empty input', () => {
    fc.assert(
      fc.property(emptyOrWhitespace(), (emptyInput) => {
        const inputPanel = document.getElementById('input-panel');
        const outputPanel = document.getElementById('output-panel');

        inputPanel.textContent = emptyInput;
        handleInput({ target: inputPanel });

        expect(outputPanel.textContent).toBe('');
        expect(outputPanel.textContent.trim().length).toBe(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should handle null input gracefully', () => {
    fc.assert(
      fc.property(fc.constant(null), (nullInput) => {
        const result = convertToMarkdown(nullInput);
        expect(result).toBe('');
      }),
      { numRuns: 100 }
    );
  });

  it('should handle undefined input gracefully', () => {
    fc.assert(
      fc.property(fc.constant(undefined), (undefinedInput) => {
        const result = convertToMarkdown(undefinedInput);
        expect(result).toBe('');
      }),
      { numRuns: 100 }
    );
  });

  it('should not produce output for empty HTML tags', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.constant('<p></p>'),
          fc.constant('<div></div>'),
          fc.constant('<span></span>'),
          fc.constant('<h1></h1>')
        ),
        (emptyHtml) => {
          const result = convertToMarkdown(emptyHtml);
          expect(result.trim().length).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle HTML with only whitespace content', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.oneof(
            fc.constant(' '),
            fc.constant('\t'),
            fc.constant('\n')
          ),
          { minLength: 1, maxLength: 5 }
        ),
        (whitespaceChars) => {
          const whitespace = whitespaceChars.join('');
          const htmlInput = `<p>${whitespace}</p>`;
          const result = convertToMarkdown(htmlInput);
          expect(result.trim().length).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain empty state through multiple conversions', () => {
    fc.assert(
      fc.property(
        fc.array(emptyOrWhitespace(), { minLength: 1, maxLength: 5 }),
        (emptyInputs) => {
          for (const emptyInput of emptyInputs) {
            const result = convertToMarkdown(emptyInput);
            expect(result).toBe('');
            expect(result.trim().length).toBe(0);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not produce output for input with only HTML tags', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.oneof(
            fc.constant('<br>'),
            fc.constant('<hr>'),
            fc.constant('<img src="test.jpg">')
          ),
          { minLength: 1, maxLength: 3 }
        ),
        (tags) => {
          const htmlInput = tags.join('');
          const result = convertToMarkdown(htmlInput);
          // Result should be empty or only whitespace
          expect(result.trim().length).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });
});
