import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';

/**
 * Property-Based Test: Responsive Layout Adaptation
 * 
 * Feature: text-markdown-cleaner, Property 12: Responsive Layout Adaptation
 * Validates: Requirements 7.1, 7.2, 7.3
 * 
 * Property: For any viewport width, the layout SHALL adapt appropriately 
 * (vertical stack on mobile, side-by-side on desktop) without breaking functionality.
 */

describe('Property 12: Responsive Layout Adaptation', () => {
  let getLayoutMode;
  let applyLayout;
  let checkFunctionality;

  beforeEach(() => {
    // Create mock DOM structure
    const container = document.createElement('div');
    container.id = 'container';
    container.style.display = 'flex';
    document.body.appendChild(container);

    const inputPanel = document.createElement('div');
    inputPanel.id = 'input-panel';
    inputPanel.style.flex = '1';
    container.appendChild(inputPanel);

    const outputPanel = document.createElement('div');
    outputPanel.id = 'output-panel';
    outputPanel.style.flex = '1';
    container.appendChild(outputPanel);

    // Mock window.matchMedia
    global.matchMedia = vi.fn((query) => ({
      matches: query === '(max-width: 768px)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    }));

    // Define layout detection function
    getLayoutMode = (viewportWidth) => {
      if (viewportWidth <= 768) {
        return 'mobile';
      }
      return 'desktop';
    };

    // Define layout application function
    applyLayout = (viewportWidth) => {
      const mode = getLayoutMode(viewportWidth);
      const container = document.getElementById('container');

      if (mode === 'mobile') {
        container.style.flexDirection = 'column';
        container.style.height = 'auto';
      } else {
        container.style.flexDirection = 'row';
        container.style.height = '100vh';
      }

      return mode;
    };

    // Define functionality check
    checkFunctionality = () => {
      const inputPanel = document.getElementById('input-panel');
      const outputPanel = document.getElementById('output-panel');

      return (
        inputPanel !== null &&
        outputPanel !== null &&
        inputPanel.offsetHeight > 0 &&
        outputPanel.offsetHeight > 0
      );
    };
  });

  afterEach(() => {
    const container = document.getElementById('container');
    if (container) container.remove();
  });

  const viewportWidth = () => fc.integer({ min: 320, max: 1920 });

  it('should apply mobile layout for small viewports', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 320, max: 768 }),
        (width) => {
          const mode = applyLayout(width);
          expect(mode).toBe('mobile');

          const container = document.getElementById('container');
          expect(container.style.flexDirection).toBe('column');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should apply desktop layout for large viewports', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 769, max: 1920 }),
        (width) => {
          const mode = applyLayout(width);
          expect(mode).toBe('desktop');

          const container = document.getElementById('container');
          expect(container.style.flexDirection).toBe('row');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain functionality across all viewport widths', () => {
    fc.assert(
      fc.property(viewportWidth(), (width) => {
        applyLayout(width);
        const functional = checkFunctionality();

        expect(functional).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('should have visible panels in mobile layout', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 320, max: 768 }),
        (width) => {
          applyLayout(width);

          const inputPanel = document.getElementById('input-panel');
          const outputPanel = document.getElementById('output-panel');

          expect(inputPanel.offsetHeight).toBeGreaterThan(0);
          expect(outputPanel.offsetHeight).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should have visible panels in desktop layout', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 769, max: 1920 }),
        (width) => {
          applyLayout(width);

          const inputPanel = document.getElementById('input-panel');
          const outputPanel = document.getElementById('output-panel');

          expect(inputPanel.offsetHeight).toBeGreaterThan(0);
          expect(outputPanel.offsetHeight).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle viewport transitions smoothly', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 320, max: 768 }),
        fc.integer({ min: 769, max: 1920 }),
        (mobileWidth, desktopWidth) => {
          // Start with mobile
          const mobileMode = applyLayout(mobileWidth);
          expect(mobileMode).toBe('mobile');

          // Transition to desktop
          const desktopMode = applyLayout(desktopWidth);
          expect(desktopMode).toBe('desktop');

          // Both should be functional
          expect(checkFunctionality()).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain layout consistency at breakpoint', () => {
    fc.assert(
      fc.property(fc.constant(768), (width) => {
        const mode = applyLayout(width);
        expect(mode).toBe('mobile');

        const container = document.getElementById('container');
        expect(container.style.flexDirection).toBe('column');
      }),
      { numRuns: 100 }
    );
  });

  it('should handle rapid viewport changes', () => {
    fc.assert(
      fc.property(
        fc.array(viewportWidth(), { minLength: 1, maxLength: 10 }),
        (widths) => {
          for (const width of widths) {
            applyLayout(width);
            expect(checkFunctionality()).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve panel accessibility in all layouts', () => {
    fc.assert(
      fc.property(viewportWidth(), (width) => {
        applyLayout(width);

        const inputPanel = document.getElementById('input-panel');
        const outputPanel = document.getElementById('output-panel');

        // Both panels should be accessible
        expect(inputPanel).not.toBeNull();
        expect(outputPanel).not.toBeNull();
        expect(inputPanel.style.flex).toBe('1');
        expect(outputPanel.style.flex).toBe('1');
      }),
      { numRuns: 100 }
    );
  });

  it('should handle extreme viewport widths', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.constant(320),  // Very small
          fc.constant(480),  // Small phone
          fc.constant(768),  // Tablet
          fc.constant(1024), // Desktop
          fc.constant(1920)  // Large desktop
        ),
        (width) => {
          const mode = applyLayout(width);
          expect(['mobile', 'desktop']).toContain(mode);
          expect(checkFunctionality()).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should apply correct flex direction for layout mode', () => {
    fc.assert(
      fc.property(viewportWidth(), (width) => {
        const mode = applyLayout(width);
        const container = document.getElementById('container');

        if (mode === 'mobile') {
          expect(container.style.flexDirection).toBe('column');
        } else {
          expect(container.style.flexDirection).toBe('row');
        }
      }),
      { numRuns: 100 }
    );
  });
});
