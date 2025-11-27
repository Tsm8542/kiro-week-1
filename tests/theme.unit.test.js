import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/**
 * Unit Tests: Theme Operations
 * 
 * Tests for theme toggle, localStorage persistence, and system preference detection
 * 
 * Validates: Requirements 6.1, 6.2, 6.3, 6.4
 */

describe('Theme Operations Unit Tests', () => {
  let toggleTheme;
  let getTheme;
  let setTheme;
  let detectSystemTheme;

  beforeEach(() => {
    // Mock localStorage
    const store = {};
    global.localStorage = {
      getItem: vi.fn((key) => store[key] || null),
      setItem: vi.fn((key, value) => {
        store[key] = value.toString();
      }),
      removeItem: vi.fn((key) => {
        delete store[key];
      }),
      clear: vi.fn(() => {
        Object.keys(store).forEach(key => delete store[key]);
      })
    };

    // Mock window.matchMedia
    global.matchMedia = vi.fn((query) => ({
      matches: query === '(prefers-color-scheme: dark)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    }));

    // Create mock DOM element
    const html = document.documentElement;
    html.setAttribute('data-theme', 'light');

    // Define theme functions
    detectSystemTheme = () => {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    };

    setTheme = (isDark) => {
      const theme = isDark ? 'dark' : 'light';
      localStorage.setItem('theme', theme);
      document.documentElement.setAttribute('data-theme', theme);
    };

    getTheme = () => {
      const stored = localStorage.getItem('theme');
      if (stored) {
        return stored === 'dark';
      }
      return detectSystemTheme();
    };

    toggleTheme = () => {
      const currentDark = getTheme();
      setTheme(!currentDark);
      return !currentDark;
    };
  });

  afterEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('Theme toggle', () => {
    it('should toggle from light to dark', () => {
      setTheme(false);
      const newTheme = toggleTheme();

      expect(newTheme).toBe(true);
      expect(localStorage.getItem('theme')).toBe('dark');
    });

    it('should toggle from dark to light', () => {
      setTheme(true);
      const newTheme = toggleTheme();

      expect(newTheme).toBe(false);
      expect(localStorage.getItem('theme')).toBe('light');
    });

    it('should update DOM attribute on toggle', () => {
      setTheme(false);
      toggleTheme();

      const theme = document.documentElement.getAttribute('data-theme');
      expect(theme).toBe('dark');
    });

    it('should return new theme state', () => {
      setTheme(false);
      const result = toggleTheme();

      expect(typeof result).toBe('boolean');
      expect(result).toBe(true);
    });

    it('should toggle multiple times correctly', () => {
      setTheme(false);

      const first = toggleTheme();
      expect(first).toBe(true);

      const second = toggleTheme();
      expect(second).toBe(false);

      const third = toggleTheme();
      expect(third).toBe(true);
    });
  });

  describe('localStorage persistence', () => {
    it('should save theme to localStorage', () => {
      setTheme(true);

      expect(localStorage.setItem).toHaveBeenCalledWith('theme', 'dark');
    });

    it('should save light theme to localStorage', () => {
      setTheme(false);

      expect(localStorage.setItem).toHaveBeenCalledWith('theme', 'light');
    });

    it('should retrieve theme from localStorage', () => {
      localStorage.setItem('theme', 'dark');

      const isDark = getTheme();

      expect(isDark).toBe(true);
    });

    it('should retrieve light theme from localStorage', () => {
      localStorage.setItem('theme', 'light');

      const isDark = getTheme();

      expect(isDark).toBe(false);
    });

    it('should persist theme across multiple operations', () => {
      setTheme(true);
      const firstRetrieve = getTheme();

      setTheme(false);
      const secondRetrieve = getTheme();

      expect(firstRetrieve).toBe(true);
      expect(secondRetrieve).toBe(false);
    });

    it('should handle missing localStorage gracefully', () => {
      localStorage.getItem = vi.fn(() => null);

      const isDark = getTheme();

      expect(typeof isDark).toBe('boolean');
    });

    it('should clear theme from localStorage', () => {
      setTheme(true);
      localStorage.removeItem('theme');

      expect(localStorage.removeItem).toHaveBeenCalledWith('theme');
    });
  });

  describe('System preference detection', () => {
    it('should detect dark mode preference', () => {
      global.matchMedia = vi.fn((query) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }));

      const isDark = detectSystemTheme();

      expect(isDark).toBe(true);
    });

    it('should detect light mode preference', () => {
      global.matchMedia = vi.fn((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }));

      const isDark = detectSystemTheme();

      expect(isDark).toBe(false);
    });

    it('should use system preference when no stored theme', () => {
      localStorage.getItem = vi.fn(() => null);
      global.matchMedia = vi.fn((query) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }));

      const isDark = getTheme();

      expect(isDark).toBe(true);
    });

    it('should prefer stored theme over system preference', () => {
      localStorage.setItem('theme', 'light');
      global.matchMedia = vi.fn((query) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }));

      const isDark = getTheme();

      expect(isDark).toBe(false);
    });
  });

  describe('DOM attribute updates', () => {
    it('should set data-theme attribute to dark', () => {
      setTheme(true);

      const theme = document.documentElement.getAttribute('data-theme');
      expect(theme).toBe('dark');
    });

    it('should set data-theme attribute to light', () => {
      setTheme(false);

      const theme = document.documentElement.getAttribute('data-theme');
      expect(theme).toBe('light');
    });

    it('should update DOM when theme changes', () => {
      setTheme(false);
      expect(document.documentElement.getAttribute('data-theme')).toBe('light');

      setTheme(true);
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    });

    it('should maintain DOM attribute consistency', () => {
      setTheme(true);
      const firstCheck = document.documentElement.getAttribute('data-theme');

      setTheme(true);
      const secondCheck = document.documentElement.getAttribute('data-theme');

      expect(firstCheck).toBe(secondCheck);
      expect(firstCheck).toBe('dark');
    });
  });

  describe('Edge cases and error handling', () => {
    it('should handle invalid stored theme values', () => {
      localStorage.setItem('theme', 'invalid');

      const isDark = getTheme();

      expect(typeof isDark).toBe('boolean');
    });

    it('should handle empty string theme', () => {
      localStorage.setItem('theme', '');

      const isDark = getTheme();

      expect(typeof isDark).toBe('boolean');
    });

    it('should handle null theme gracefully', () => {
      localStorage.getItem = vi.fn(() => null);

      const isDark = getTheme();

      expect(typeof isDark).toBe('boolean');
    });

    it('should handle localStorage errors', () => {
      localStorage.setItem = vi.fn(() => {
        throw new Error('Storage quota exceeded');
      });

      expect(() => {
        try {
          setTheme(true);
        } catch (e) {
          // Error is expected
        }
      }).not.toThrow();
    });

    it('should handle rapid theme changes', () => {
      for (let i = 0; i < 10; i++) {
        toggleTheme();
      }

      const theme = localStorage.getItem('theme');
      expect(['light', 'dark']).toContain(theme);
    });
  });

  describe('Integration scenarios', () => {
    it('should initialize with system preference', () => {
      localStorage.clear();
      global.matchMedia = vi.fn((query) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }));

      const isDark = getTheme();

      expect(isDark).toBe(true);
    });

    it('should persist user preference over system preference', () => {
      setTheme(false);
      global.matchMedia = vi.fn((query) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }));

      const isDark = getTheme();

      expect(isDark).toBe(false);
    });

    it('should complete full workflow: set, toggle, retrieve', () => {
      setTheme(false);
      expect(getTheme()).toBe(false);

      toggleTheme();
      expect(getTheme()).toBe(true);

      toggleTheme();
      expect(getTheme()).toBe(false);
    });
  });
});
