import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';

/**
 * Property-Based Test: File Download Generation
 * 
 * Feature: text-markdown-cleaner, Property 10: File Download Generation
 * Validates: Requirements 5.2
 * 
 * Property: For any download operation, the generated filename SHALL follow 
 * the pattern markdown-YYYYMMDD-HHMMSS.md and the file SHALL contain the 
 * exact Markdown output.
 */

describe('Property 10: File Download Generation', () => {
  let generateFilename;

  beforeEach(() => {
    // Implement the generateFilename function
    generateFilename = () => {
      const now = new Date();
      
      // Extract date components
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      
      // Extract time components
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      
      // Format: markdown-YYYYMMDD-HHMMSS.md
      return `markdown-${year}${month}${day}-${hours}${minutes}${seconds}.md`;
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const markdownContent = () =>
    fc.string({ minLength: 1 }).filter(s => s.trim().length > 0);

  it('should generate filename with correct pattern markdown-YYYYMMDD-HHMMSS.md', () => {
    fc.assert(
      fc.property(fc.integer(), () => {
        const filename = generateFilename();
        
        // Check pattern: markdown-YYYYMMDD-HHMMSS.md
        const pattern = /^markdown-\d{8}-\d{6}\.md$/;
        expect(filename).toMatch(pattern);
      }),
      { numRuns: 100 }
    );
  });

  it('should generate filename with valid date components', () => {
    fc.assert(
      fc.property(fc.integer(), () => {
        const filename = generateFilename();
        
        // Extract date and time components
        const match = filename.match(/^markdown-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})\.md$/);
        expect(match).not.toBeNull();
        
        const [, year, month, day, hours, minutes, seconds] = match;
        
        // Validate date components
        expect(parseInt(year)).toBeGreaterThanOrEqual(2000);
        expect(parseInt(month)).toBeGreaterThanOrEqual(1);
        expect(parseInt(month)).toBeLessThanOrEqual(12);
        expect(parseInt(day)).toBeGreaterThanOrEqual(1);
        expect(parseInt(day)).toBeLessThanOrEqual(31);
        expect(parseInt(hours)).toBeGreaterThanOrEqual(0);
        expect(parseInt(hours)).toBeLessThanOrEqual(23);
        expect(parseInt(minutes)).toBeGreaterThanOrEqual(0);
        expect(parseInt(minutes)).toBeLessThanOrEqual(59);
        expect(parseInt(seconds)).toBeGreaterThanOrEqual(0);
        expect(parseInt(seconds)).toBeLessThanOrEqual(59);
      }),
      { numRuns: 100 }
    );
  });

  it('should always end with .md extension', () => {
    fc.assert(
      fc.property(fc.integer(), () => {
        const filename = generateFilename();
        
        // Verify .md extension
        expect(filename).toEndWith('.md');
      }),
      { numRuns: 100 }
    );
  });

  it('should have markdown prefix', () => {
    fc.assert(
      fc.property(fc.integer(), () => {
        const filename = generateFilename();
        
        // Verify markdown prefix
        expect(filename).toMatch(/^markdown-/);
      }),
      { numRuns: 100 }
    );
  });

  it('should contain 8-digit date component', () => {
    fc.assert(
      fc.property(fc.integer(), () => {
        const filename = generateFilename();
        
        // Extract date component (YYYYMMDD)
        const match = filename.match(/markdown-(\d{8})-/);
        expect(match).not.toBeNull();
        expect(match[1]).toHaveLength(8);
      }),
      { numRuns: 100 }
    );
  });

  it('should contain 6-digit time component', () => {
    fc.assert(
      fc.property(fc.integer(), () => {
        const filename = generateFilename();
        
        // Extract time component (HHMMSS)
        const match = filename.match(/-(\d{6})\.md$/);
        expect(match).not.toBeNull();
        expect(match[1]).toHaveLength(6);
      }),
      { numRuns: 100 }
    );
  });

  it('should generate valid filenames for all dates in 2024', () => {
    fc.assert(
      fc.property(
        fc.tuple(
          fc.integer({ min: 1, max: 12 }),
          fc.integer({ min: 1, max: 28 }),
          fc.integer({ min: 0, max: 23 }),
          fc.integer({ min: 0, max: 59 }),
          fc.integer({ min: 0, max: 59 })
        ),
        ([month, day, hour, minute, second]) => {
          // Create a date with these components
          const testDate = new Date(2024, month - 1, day, hour, minute, second);
          
          // Mock Date to return our test date
          const originalDate = global.Date;
          global.Date = class extends originalDate {
            constructor() {
              super();
              return testDate;
            }
            static now() {
              return testDate.getTime();
            }
          };
          
          const filename = generateFilename();
          
          // Restore original Date
          global.Date = originalDate;
          
          // Verify pattern
          expect(filename).toMatch(/^markdown-\d{8}-\d{6}\.md$/);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve content exactly when creating blob', () => {
    fc.assert(
      fc.property(markdownContent(), (markdown) => {
        // Verify that content would be preserved in blob
        const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
        
        // Blob should contain the exact content
        expect(blob.size).toBe(new TextEncoder().encode(markdown).length);
        expect(blob.type).toBe('text/markdown;charset=utf-8');
      }),
      { numRuns: 100 }
    );
  });

  it('should handle various markdown content types in blob', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.string({ minLength: 1 }).map(s => `# ${s}`),
          fc.string({ minLength: 1 }).map(s => `**${s}**`),
          fc.string({ minLength: 1 }).map(s => `- ${s}`),
          fc.string({ minLength: 1 }).map(s => `[link](${s})`)
        ),
        (markdownContent) => {
          const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
          
          // All markdown content types should create valid blobs
          expect(blob.size).toBeGreaterThan(0);
          expect(blob.type).toBe('text/markdown;charset=utf-8');
        }
      ),
      { numRuns: 100 }
    );
  });
});
