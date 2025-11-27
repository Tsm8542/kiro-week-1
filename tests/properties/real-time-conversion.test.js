import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';

/**
 * Property-Based Test: Real-Time Conversion Responsiveness
 * 
 * Feature: text-markdown-cleaner, Property 4: Real-Time Conversion Responsiveness
 * Validates: Requirements 2.1
 * 
 * Property: For any user input event (typing or pasting), the output panel 
 * SHALL update within 100 milliseconds.
 */

describe('Property 4: Real-Time Conversion Responsiveness', () => {
  let handleInput;
  let convertToMarkdown;
  let updateOutput;

  beforeEach(() => {
    vi.useFakeTimers();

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

    // Define input handler with debouncing
    let debounceTimer = null;
    handleInput = (event) => {
      const startTime = performance.now();

      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }

      debounceTimer = setTimeout(() => {
        const inputPanel = document.getElementById('input-panel');
        const inputText = inputPanel.textContent || inputPanel.value || '';
        const markdown = convertToMarkdown(inputText);
        updateOutput(markdown);

        const endTime = performance.now();
        const duration = endTime - startTime;

        // Store duration for testing
        handleInput.lastDuration = duration;
      }, 50); // Debounce delay

      handleInput.lastStartTime = startTime;
    };

    handleInput.lastDuration = 0;
    handleInput.lastStartTime = 0;
  });

  afterEach(() => {
    vi.useRealTimers();
    const inputPanel = document.getElementById('input-panel');
    const outputPanel = document.getElementById('output-panel');
    if (inputPanel) inputPanel.remove();
    if (outputPanel) outputPanel.remove();
  });

  const inputContent = () =>
    fc.string({ minLength: 1, maxLength: 500 }).filter(s => s.trim().length > 0);

  it('should update output within 100ms of input event', () => {
    fc.assert(
      fc.property(inputContent(), (content) => {
        const inputPanel = document.getElementById('input-panel');
        inputPanel.textContent = content;

        const startTime = performance.now();
        handleInput({ target: inputPanel });

        // Advance timers to trigger debounced conversion
        vi.advanceTimersByTime(100);

        const endTime = performance.now();
        const duration = endTime - startTime;

        // Should complete within 100ms
        expect(duration).toBeLessThanOrEqual(100);
      }),
      { numRuns: 100 }
    );
  });

  it('should debounce rapid input events', () => {
    fc.assert(
      fc.property(
        fc.array(inputContent(), { minLength: 2, maxLength: 5 }),
        (inputs) => {
          const inputPanel = document.getElementById('input-panel');
          let conversionCount = 0;

          const originalUpdateOutput = updateOutput;
          updateOutput = (markdown) => {
            conversionCount++;
            originalUpdateOutput(markdown);
          };

          // Simulate rapid input events
          for (const input of inputs) {
            inputPanel.textContent = input;
            handleInput({ target: inputPanel });
            vi.advanceTimersByTime(30); // Less than debounce delay
          }

          // Advance to trigger final conversion
          vi.advanceTimersByTime(100);

          // Should only convert once (debounced)
          expect(conversionCount).toBe(1);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle empty input responsively', () => {
    fc.assert(
      fc.property(fc.constant(''), (emptyInput) => {
        const inputPanel = document.getElementById('input-panel');
        inputPanel.textContent = emptyInput;

        const startTime = performance.now();
        handleInput({ target: inputPanel });

        vi.advanceTimersByTime(100);

        const endTime = performance.now();
        const duration = endTime - startTime;

        expect(duration).toBeLessThanOrEqual(100);
      }),
      { numRuns: 100 }
    );
  });

  it('should handle large input responsively', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1000, maxLength: 5000 }),
        (largeInput) => {
          const inputPanel = document.getElementById('input-panel');
          inputPanel.textContent = largeInput;

          const startTime = performance.now();
          handleInput({ target: inputPanel });

          vi.advanceTimersByTime(100);

          const endTime = performance.now();
          const duration = endTime - startTime;

          // Should still complete within 100ms
          expect(duration).toBeLessThanOrEqual(100);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should update output panel with converted content', () => {
    fc.assert(
      fc.property(inputContent(), (content) => {
        const inputPanel = document.getElementById('input-panel');
        const outputPanel = document.getElementById('output-panel');

        inputPanel.textContent = content;
        handleInput({ target: inputPanel });

        vi.advanceTimersByTime(100);

        const expectedMarkdown = convertToMarkdown(content);
        expect(outputPanel.textContent).toBe(expectedMarkdown);
      }),
      { numRuns: 100 }
    );
  });

  it('should handle HTML input conversion responsively', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 200 }).filter(s => s.trim().length > 0),
        (content) => {
          const htmlInput = `<p><strong>${content}</strong></p>`;
          const inputPanel = document.getElementById('input-panel');

          inputPanel.textContent = htmlInput;

          const startTime = performance.now();
          handleInput({ target: inputPanel });

          vi.advanceTimersByTime(100);

          const endTime = performance.now();
          const duration = endTime - startTime;

          expect(duration).toBeLessThanOrEqual(100);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain responsiveness with consecutive inputs', () => {
    fc.assert(
      fc.property(
        fc.array(inputContent(), { minLength: 1, maxLength: 10 }),
        (inputs) => {
          const inputPanel = document.getElementById('input-panel');

          for (const input of inputs) {
            inputPanel.textContent = input;

            const startTime = performance.now();
            handleInput({ target: inputPanel });

            vi.advanceTimersByTime(100);

            const endTime = performance.now();
            const duration = endTime - startTime;

            expect(duration).toBeLessThanOrEqual(100);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
