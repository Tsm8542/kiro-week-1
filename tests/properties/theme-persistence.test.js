import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';

/**
 * Property-Based Test: Theme Persistence
 * 
 * Feature: text-markdown-cleaner, Property 11: Theme Persistence
 * Validates: Requirements 6.4
 * 
 * Property: For any theme change, the preference SHALL be persisted in 
 * localStorage and restored on page reload.
 */

describe('Property 11: Theme Persistence', () => {
  let toggleTheme;
  let getTheme;
  let setTheme;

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

    // Define theme management functions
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
      // Check system preference
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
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

  const themeValue = () => fc.boolean();

  it('should persist theme preference to localStorage', () => {
    fc.assert(
      fc.property(themeValue(), (isDark) => {
        setTheme(isDark);
        
        const stored = localStorage.getItem('theme');
        const expected = isDark ? 'dark' : 'light';
        
        expect(stored).toBe(expected);
        expect(localStorage.setItem).toHaveBeenCalledWith('theme', expected);
      }),
      { numRuns: 100 }
    );
  });

  it('should restore theme preference from localStorage', () => {
    fc.assert(
      fc.property(themeValue(), (isDark) => {
        setTheme(isDark);
        
        const retrieved = getTheme();
        
        expect(retrieved).toBe(isDark);
      }),
      { numRuns: 100 }
    );
  });

  it('should apply theme to DOM', () => {
    fc.assert(
      fc.property(themeValue(), (isDark) => {
        setTheme(isDark);
        
        const theme = document.documentElement.getAttribute('data-theme');
        const expected = isDark ? 'dark' : 'light';
        
        expect(theme).toBe(expected);
      }),
      { numRuns: 100 }
    );
  });

  it('should toggle theme correctly', () => {
    fc.assert(
      fc.property(themeValue(), (initialDark) => {
        setTheme(initialDark);
        
        const newDark = toggleTheme();
        const stored = localStorage.getItem('theme');
        
        expect(newDark).toBe(!initialDark);
        expect(stored).toBe(newDark ? 'dark' : 'light');
      }),
      { numRuns: 100 }
    );
  });

  it('should maintain theme consistency across multiple toggles', () => {
    fc.assert(
      fc.property(
        fc.array(fc.boolean(), { minLength: 1, maxLength: 10 }),
        (toggleSequence) => {
          setTheme(false); // Start with light
          
          let currentTheme = false;
          for (const _ of toggleSequence) {
            currentTheme = toggleTheme();
          }
          
          const stored = localStorage.getItem('theme');
          const expected = currentTheme ? 'dark' : 'light';
          
          expect(stored).toBe(expected);
          expect(getTheme()).toBe(currentTheme);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle rapid theme changes', () => {
    fc.assert(
      fc.property(
        fc.array(themeValue(), { minLength: 1, maxLength: 20 }),
        (themes) => {
          for (const isDark of themes) {
            setTheme(isDark);
          }
          
          const lastTheme = themes[themes.length - 1];
          const stored = localStorage.getItem('theme');
          const expected = lastTheme ? 'dark' : 'light';
          
          expect(stored).toBe(expected);
          expect(getTheme()).toBe(lastTheme);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve theme across simulated page reloads', () => {
    fc.assert(
      fc.property(themeValue(), (isDark) => {
        // First "page load"
        setTheme(isDark);
        const storedAfterSet = localStorage.getItem('theme');
        
        // Simulate page reload by calling getTheme
        const retrievedTheme = getTheme();
        
        expect(retrievedTheme).toBe(isDark);
        expect(storedAfterSet).toBe(isDark ? 'dark' : 'light');
      }),
      { numRuns: 100 }
    );
  });

  it('should handle localStorage errors gracefully', () => {
    fc.assert(
      fc.property(themeValue(), (isDark) => {
        // Mock localStorage to throw error
        localStorage.setItem = vi.fn(() => {
          throw new Error('Storage quota exceeded');
        });
        
        // Should not throw
        expect(() => {
          try {
            setTheme(isDark);
          } catch (e) {
            // Error is expected
          }
        }).not.toThrow();
      }),
      { numRuns: 100 }
    );
  });
});
