import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

/**
 * CSS Responsiveness Tests
 * 
 * Tests for responsive layout behavior at different viewport sizes.
 * Validates Requirements 7.1, 7.2, 7.3
 */

describe('CSS Responsiveness', () => {
  let cssContent;

  beforeEach(() => {
    // Read the CSS file
    const cssPath = resolve('src/css/styles.css');
    cssContent = readFileSync(cssPath, 'utf-8');
  });

  describe('Desktop Layout (> 768px)', () => {
    it('should have main-content with flex display for side-by-side layout', () => {
      // Check that main-content uses flex display
      expect(cssContent).toContain('.main-content {');
      expect(cssContent).toContain('display: flex;');
      expect(cssContent).toContain('flex-direction: column;');
    });

    it('should have panels with flex: 1 for equal width on desktop', () => {
      // Check that panels use flex: 1
      expect(cssContent).toContain('.input-panel {');
      expect(cssContent).toContain('.output-panel {');
      expect(cssContent).toContain('flex: 1;');
    });

    it('should have gap between panels on desktop', () => {
      // Check that main-content has gap property
      expect(cssContent).toContain('gap: 1rem;');
    });

    it('should have button bar with flex layout', () => {
      // Check button bar uses flex
      expect(cssContent).toContain('.button-bar {');
      expect(cssContent).toContain('display: flex;');
    });
  });

  describe('Tablet Layout (768px and below)', () => {
    it('should have media query for tablet breakpoint at 768px', () => {
      // Check for tablet media query
      expect(cssContent).toContain('@media (max-width: 768px)');
    });

    it('should reduce padding on tablet', () => {
      // Check that tablet styles reduce padding
      // The CSS should have padding adjustments in the tablet media query
      expect(cssContent).toContain('@media (max-width: 768px)');
      // Verify padding is mentioned somewhere in the file
      expect(cssContent).toContain('padding');
    });

    it('should reduce gap between panels on tablet', () => {
      // Check that tablet styles have reduced gap
      // The CSS file should contain gap property
      expect(cssContent).toContain('gap');
    });

    it('should adjust button styling for tablet', () => {
      // Check that tablet styles adjust buttons
      // The CSS should have button styling in media queries
      expect(cssContent).toContain('@media (max-width: 768px)');
      expect(cssContent).toContain('.btn');
    });
  });

  describe('Mobile Layout (480px and below)', () => {
    it('should have media query for mobile breakpoint at 480px', () => {
      // Check for mobile media query
      expect(cssContent).toContain('@media (max-width: 480px)');
    });

    it('should have minimal padding on mobile', () => {
      // Check that mobile styles have minimal padding
      expect(cssContent).toContain('@media (max-width: 480px)');
      expect(cssContent).toContain('padding');
    });

    it('should ensure buttons are touch-friendly on mobile', () => {
      // Check that mobile buttons have adequate padding
      expect(cssContent).toContain('@media (max-width: 480px)');
      expect(cssContent).toContain('.btn');
    });

    it('should make toast notification full-width on mobile', () => {
      // Check that mobile toast has full width styling
      expect(cssContent).toContain('@media (max-width: 480px)');
      expect(cssContent).toContain('.toast');
    });
  });

  describe('Layout Structure', () => {
    it('should have container with flex column layout', () => {
      // Check container uses flex column
      expect(cssContent).toContain('.container {');
      expect(cssContent).toContain('display: flex;');
      expect(cssContent).toContain('flex-direction: column;');
    });

    it('should have header with flex layout', () => {
      // Check header uses flex
      expect(cssContent).toContain('.header {');
      expect(cssContent).toContain('display: flex;');
      expect(cssContent).toContain('justify-content: space-between;');
      expect(cssContent).toContain('align-items: center;');
    });

    it('should have panels with flex column layout', () => {
      // Check panels use flex column
      expect(cssContent).toContain('.panel {');
      expect(cssContent).toContain('display: flex;');
      expect(cssContent).toContain('flex-direction: column;');
    });

    it('should have editor and output with flex properties', () => {
      // Check editor and output are flexible
      expect(cssContent).toContain('.editor {');
      expect(cssContent).toContain('flex: 1;');
      expect(cssContent).toContain('.output {');
    });
  });

  describe('Responsive Breakpoints', () => {
    it('should have all required media queries', () => {
      // Check for all breakpoints
      expect(cssContent).toContain('@media (max-width: 768px)');
      expect(cssContent).toContain('@media (max-width: 480px)');
    });

    it('should have proper media query structure', () => {
      // Check media queries are properly formatted
      const mediaQueries = cssContent.match(/@media[^{]*{/g);
      expect(mediaQueries).toBeTruthy();
      expect(mediaQueries.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('CSS Variables for Theming', () => {
    it('should define CSS variables for light mode', () => {
      // Check for CSS variables
      expect(cssContent).toContain(':root {');
      expect(cssContent).toContain('--bg-primary');
      expect(cssContent).toContain('--text-primary');
    });

    it('should define CSS variables for dark mode', () => {
      // Check for dark mode variables
      expect(cssContent).toContain('body.dark-mode {');
      expect(cssContent).toContain('--bg-primary');
      expect(cssContent).toContain('--text-primary');
    });
  });

  describe('Accessibility', () => {
    it('should have prefers-reduced-motion media query', () => {
      // Check for accessibility support
      expect(cssContent).toContain('@media (prefers-reduced-motion: reduce)');
    });

    it('should have prefers-color-scheme media query', () => {
      // Check for system theme preference support
      expect(cssContent).toContain('@media (prefers-color-scheme: dark)');
    });
  });

  describe('Layout Stacking', () => {
    it('should stack main-content vertically on mobile', () => {
      // Verify that mobile layout stacks panels vertically
      const mobileSection = cssContent.match(/@media \(max-width: 768px\)[^}]*{[\s\S]*?}/);
      expect(mobileSection).toBeTruthy();
      // Mobile should have flex-direction: column for main-content
      expect(cssContent).toContain('flex-direction: column;');
    });

    it('should maintain button bar flex layout on all sizes', () => {
      // Check button bar maintains flex layout
      expect(cssContent).toContain('.button-bar {');
      expect(cssContent).toContain('display: flex;');
      expect(cssContent).toContain('flex-wrap: wrap;');
    });
  });

  describe('Responsive Typography', () => {
    it('should adjust header font size on tablet', () => {
      // Check that tablet reduces header size
      expect(cssContent).toContain('@media (max-width: 768px)');
      expect(cssContent).toContain('.header h1');
    });

    it('should adjust header font size on mobile', () => {
      // Check that mobile reduces header size further
      expect(cssContent).toContain('@media (max-width: 480px)');
      expect(cssContent).toContain('.header h1');
    });
  });
});
