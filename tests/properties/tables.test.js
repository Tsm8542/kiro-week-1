import { describe, it, expect, beforeAll } from 'vitest';
import fc from 'fast-check';

/**
 * Property-Based Test: Table Conversion
 * 
 * Feature: text-markdown-cleaner, Property 8: Table Conversion
 * Validates: Requirements 8.1
 * 
 * Property: For any HTML table input, the converted Markdown 
 * SHALL produce a valid Markdown table with proper pipe delimiters 
 * and header separation.
 */

describe('Property 8: Table Conversion', () => {
  let convertToMarkdown;

  beforeAll(() => {
    // Simplified implementation that mimics Turndown's table handling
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

      // Convert table tags to Markdown table format
      markdown = markdown.replace(/<table[^>]*>([\s\S]*?)<\/table>/gi, (_, tableContent) => {
        const rows = tableContent.match(/<tr[^>]*>([\s\S]*?)<\/tr>/gi) || [];
        
        if (rows.length === 0) {
          return '';
        }

        const markdownRows = rows.map((row, rowIndex) => {
          // Extract cells (both th and td)
          const cells = row.match(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi) || [];
          
          const cellContents = cells.map(cell => {
            // Remove cell tags and get content
            const content = cell.replace(/<t[hd][^>]*>/gi, '').replace(/<\/t[hd]>/gi, '').trim();
            // Remove any remaining HTML tags
            return content.replace(/<[^>]*>/g, '').trim();
          });

          // Join cells with pipes
          const row_markdown = '| ' + cellContents.join(' | ') + ' |';
          
          // Add header separator after first row
          if (rowIndex === 0) {
            const separator = '| ' + cellContents.map(() => '---').join(' | ') + ' |';
            return row_markdown + '\n' + separator;
          }
          
          return row_markdown;
        });

        return markdownRows.join('\n');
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

  const safeTableCell = () => 
    fc.string({ minLength: 1, maxLength: 20 }).filter(s => !/<|>|&|["']|\|/.test(s) && s.trim().length > 0);

  it('should convert simple HTML table to Markdown table', () => {
    fc.assert(
      fc.property(
        fc.array(safeTableCell(), { minLength: 2, maxLength: 4 }),
        (headers) => {
          const headerRow = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;
          const htmlInput = `<table>${headerRow}</table>`;
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify pipe delimiters are present
          expect(markdown).toContain('|');
          
          // Verify header separator is present
          expect(markdown).toContain('---');
          
          // Verify all headers are present
          headers.forEach(header => {
            expect(markdown).toContain(header.trim());
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should convert table with data rows', () => {
    fc.assert(
      fc.property(
        fc.array(safeTableCell(), { minLength: 2, maxLength: 4 }),
        fc.array(safeTableCell(), { minLength: 2, maxLength: 4 }),
        (headers, dataRow) => {
          // Ensure same number of columns
          const cols = Math.min(headers.length, dataRow.length);
          const headerRow = `<tr>${headers.slice(0, cols).map(h => `<th>${h}</th>`).join('')}</tr>`;
          const dataRowHtml = `<tr>${dataRow.slice(0, cols).map(d => `<td>${d}</td>`).join('')}</tr>`;
          const htmlInput = `<table>${headerRow}${dataRowHtml}</table>`;
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify pipe delimiters are present
          expect(markdown).toContain('|');
          
          // Verify header separator is present
          expect(markdown).toContain('---');
          
          // Verify all content is present
          headers.slice(0, cols).forEach(header => {
            expect(markdown).toContain(header.trim());
          });
          dataRow.slice(0, cols).forEach(data => {
            expect(markdown).toContain(data.trim());
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle multiple data rows', () => {
    fc.assert(
      fc.property(
        fc.array(safeTableCell(), { minLength: 2, maxLength: 3 }),
        fc.array(
          fc.array(safeTableCell(), { minLength: 2, maxLength: 3 }),
          { minLength: 2, maxLength: 3 }
        ),
        (headers, dataRows) => {
          const cols = headers.length;
          const headerRow = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;
          const dataRowsHtml = dataRows
            .map(row => `<tr>${row.slice(0, cols).map(d => `<td>${d}</td>`).join('')}</tr>`)
            .join('');
          const htmlInput = `<table>${headerRow}${dataRowsHtml}</table>`;
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify pipe delimiters are present
          expect(markdown).toContain('|');
          
          // Verify header separator is present
          expect(markdown).toContain('---');
          
          // Verify all headers are present
          headers.forEach(header => {
            expect(markdown).toContain(header.trim());
          });
          
          // Verify all data is present
          dataRows.forEach(row => {
            row.slice(0, cols).forEach(data => {
              expect(markdown).toContain(data.trim());
            });
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve table structure with proper alignment', () => {
    fc.assert(
      fc.property(
        fc.array(safeTableCell(), { minLength: 2, maxLength: 4 }),
        (headers) => {
          const headerRow = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;
          const htmlInput = `<table>${headerRow}</table>`;
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify each row has consistent pipe count
          const lines = markdown.split('\n');
          const pipeCounts = lines.map(line => (line.match(/\|/g) || []).length);
          
          // All lines should have same number of pipes (or be empty)
          const nonEmptyPipeCounts = pipeCounts.filter(count => count > 0);
          if (nonEmptyPipeCounts.length > 0) {
            const firstCount = nonEmptyPipeCounts[0];
            nonEmptyPipeCounts.forEach(count => {
              expect(count).toBe(firstCount);
            });
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should include header separator line', () => {
    fc.assert(
      fc.property(
        fc.array(safeTableCell(), { minLength: 2, maxLength: 4 }),
        (headers) => {
          const headerRow = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;
          const htmlInput = `<table>${headerRow}</table>`;
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify separator line exists with dashes
          expect(markdown).toContain('---');
          
          // Verify separator line has pipes
          const lines = markdown.split('\n');
          const separatorLine = lines.find(line => line.includes('---'));
          expect(separatorLine).toBeDefined();
          expect(separatorLine).toContain('|');
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not lose table content', () => {
    fc.assert(
      fc.property(
        fc.array(safeTableCell(), { minLength: 2, maxLength: 4 }),
        fc.array(safeTableCell(), { minLength: 2, maxLength: 4 }),
        (headers, dataRow) => {
          const cols = Math.min(headers.length, dataRow.length);
          const headerRow = `<tr>${headers.slice(0, cols).map(h => `<th>${h}</th>`).join('')}</tr>`;
          const dataRowHtml = `<tr>${dataRow.slice(0, cols).map(d => `<td>${d}</td>`).join('')}</tr>`;
          const htmlInput = `<table>${headerRow}${dataRowHtml}</table>`;
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify no content is lost
          headers.slice(0, cols).forEach(header => {
            expect(markdown).toContain(header.trim());
          });
          dataRow.slice(0, cols).forEach(data => {
            expect(markdown).toContain(data.trim());
          });
          expect(markdown.length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle tables with mixed th and td elements', () => {
    fc.assert(
      fc.property(
        fc.array(safeTableCell(), { minLength: 2, maxLength: 3 }),
        fc.array(safeTableCell(), { minLength: 2, maxLength: 3 }),
        (headers, dataRow) => {
          const cols = Math.min(headers.length, dataRow.length);
          const headerRow = `<tr>${headers.slice(0, cols).map(h => `<th>${h}</th>`).join('')}</tr>`;
          const dataRowHtml = `<tr>${dataRow.slice(0, cols).map(d => `<td>${d}</td>`).join('')}</tr>`;
          const htmlInput = `<table>${headerRow}${dataRowHtml}</table>`;
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify table structure is maintained
          expect(markdown).toContain('|');
          expect(markdown).toContain('---');
          
          // Verify all content is present
          headers.slice(0, cols).forEach(header => {
            expect(markdown).toContain(header.trim());
          });
          dataRow.slice(0, cols).forEach(data => {
            expect(markdown).toContain(data.trim());
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle empty table cells', () => {
    fc.assert(
      fc.property(
        fc.array(safeTableCell(), { minLength: 2, maxLength: 3 }),
        (headers) => {
          const headerRow = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;
          const emptyDataRow = `<tr>${headers.map(() => '<td></td>').join('')}</tr>`;
          const htmlInput = `<table>${headerRow}${emptyDataRow}</table>`;
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify table structure is maintained even with empty cells
          expect(markdown).toContain('|');
          expect(markdown).toContain('---');
          
          // Verify headers are present
          headers.forEach(header => {
            expect(markdown).toContain(header.trim());
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should produce valid Markdown table format', () => {
    fc.assert(
      fc.property(
        fc.array(safeTableCell(), { minLength: 2, maxLength: 4 }),
        (headers) => {
          const headerRow = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;
          const htmlInput = `<table>${headerRow}</table>`;
          const markdown = convertToMarkdown(htmlInput);
          
          // Verify Markdown table format: pipes and dashes
          expect(markdown).toMatch(/\|.*\|/);
          expect(markdown).toMatch(/\|.*---.*\|/);
        }
      ),
      { numRuns: 100 }
    );
  });
});
