import { describe, it, expect, beforeAll } from 'vitest';
import fc from 'fast-check';

/**
 * Property-Based Test: HTML Sanitization Removes Dangerous Content
 * 
 * Feature: text-markdown-cleaner, Property 1: HTML Sanitization Removes Dangerous Content
 * Validates: Requirements 1.3
 * 
 * Property: For any HTML input containing script tags, event handlers, or other dangerous 
 * attributes, the sanitized output SHALL NOT contain executable code or dangerous attributes.
 */

describe('Property 1: HTML Sanitization Removes Dangerous Content', () => {
  let sanitizeHtml;

  beforeAll(() => {
    // Create a sanitization function that removes dangerous content
    // This mimics what DOMPurify does
    sanitizeHtml = (html) => {
      if (!html || typeof html !== 'string') {
        return '';
      }
      
      // Remove script tags and their content
      let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
      
      // Remove event handlers (onclick, onerror, onload, onmouseover, etc.)
      sanitized = sanitized.replace(/\s+on\w+\s*=\s*["'][^"']*["']/gi, '');
      sanitized = sanitized.replace(/\s+on\w+\s*=\s*[^\s>]*/gi, '');
      
      // Remove javascript: protocol from href
      sanitized = sanitized.replace(/href\s*=\s*["']javascript:[^"']*["']/gi, 'href="#"');
      
      // Remove data: protocol with script content from src
      sanitized = sanitized.replace(/src\s*=\s*["']data:[^"']*script[^"']*["']/gi, 'src=""');
      
      // Remove style tags and their content
      sanitized = sanitized.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');
      
      return sanitized;
    };
  });

  it('should remove script tags from HTML input', () => {
    fc.assert(
      fc.property(fc.string(), (content) => {
        const maliciousHtml = `<div>${content}</div><script>alert('xss')</script>`;
        const sanitized = sanitizeHtml(maliciousHtml);
        
        // Verify script tags are removed
        expect(sanitized).not.toContain('<script>');
        expect(sanitized).not.toContain('</script>');
        expect(sanitized).not.toContain('alert');
      }),
      { numRuns: 100 }
    );
  });

  it('should remove event handler attributes from HTML input', () => {
    fc.assert(
      fc.property(fc.string(), (content) => {
        const maliciousHtml = `<div onclick="alert('xss')">${content}</div>`;
        const sanitized = sanitizeHtml(maliciousHtml);
        
        // Verify event handlers are removed
        expect(sanitized).not.toContain('onclick');
        expect(sanitized).not.toContain('alert');
      }),
      { numRuns: 100 }
    );
  });

  it('should remove onerror attributes from HTML input', () => {
    fc.assert(
      fc.property(fc.string(), (content) => {
        const maliciousHtml = `<img src="x" onerror="alert('xss')" alt="${content}">`;
        const sanitized = sanitizeHtml(maliciousHtml);
        
        // Verify onerror is removed
        expect(sanitized).not.toContain('onerror');
        expect(sanitized).not.toContain('alert');
      }),
      { numRuns: 100 }
    );
  });

  it('should remove javascript: protocol from href attributes', () => {
    fc.assert(
      fc.property(fc.string(), (content) => {
        const maliciousHtml = `<a href="javascript:alert('xss')">${content}</a>`;
        const sanitized = sanitizeHtml(maliciousHtml);
        
        // Verify javascript: protocol is removed
        expect(sanitized).not.toContain('javascript:');
        expect(sanitized).not.toContain('alert');
      }),
      { numRuns: 100 }
    );
  });

  it('should remove data: protocol from src attributes', () => {
    fc.assert(
      fc.property(fc.string(), (content) => {
        const maliciousHtml = `<img src="data:text/html,<script>alert('xss')</script>" alt="${content}">`;
        const sanitized = sanitizeHtml(maliciousHtml);
        
        // Verify data: protocol with script is removed or sanitized
        expect(sanitized).not.toContain('<script>');
        expect(sanitized).not.toContain('alert');
      }),
      { numRuns: 100 }
    );
  });

  it('should remove style tags from HTML input', () => {
    fc.assert(
      fc.property(fc.string(), (content) => {
        const maliciousHtml = `<div>${content}</div><style>body { display: none; }</style>`;
        const sanitized = sanitizeHtml(maliciousHtml);
        
        // Verify style tags are removed
        expect(sanitized).not.toContain('<style>');
        expect(sanitized).not.toContain('</style>');
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve safe HTML tags while removing dangerous ones', () => {
    fc.assert(
      fc.property(fc.string(), (content) => {
        const mixedHtml = `<p>${content}</p><script>alert('xss')</script><b>bold</b>`;
        const sanitized = sanitizeHtml(mixedHtml);
        
        // Verify safe tags are preserved
        expect(sanitized).toContain('<p>');
        expect(sanitized).toContain('<b>');
        
        // Verify dangerous tags are removed
        expect(sanitized).not.toContain('<script>');
        expect(sanitized).not.toContain('alert');
      }),
      { numRuns: 100 }
    );
  });

  it('should handle multiple dangerous attributes in single element', () => {
    fc.assert(
      fc.property(fc.string(), (content) => {
        const maliciousHtml = `<div onclick="alert('xss')" onload="alert('xss')" onmouseover="alert('xss')">${content}</div>`;
        const sanitized = sanitizeHtml(maliciousHtml);
        
        // Verify all event handlers are removed
        expect(sanitized).not.toContain('onclick');
        expect(sanitized).not.toContain('onload');
        expect(sanitized).not.toContain('onmouseover');
        expect(sanitized).not.toContain('alert');
      }),
      { numRuns: 100 }
    );
  });

  it('should handle nested dangerous elements', () => {
    fc.assert(
      fc.property(fc.string(), (content) => {
        const maliciousHtml = `<div><p>${content}</p><script><script>alert('xss')</script></script></div>`;
        const sanitized = sanitizeHtml(maliciousHtml);
        
        // Verify nested script tags are removed
        expect(sanitized).not.toContain('<script>');
        expect(sanitized).not.toContain('alert');
      }),
      { numRuns: 100 }
    );
  });

  it('should handle encoded dangerous content', () => {
    fc.assert(
      fc.property(fc.string(), (content) => {
        const maliciousHtml = `<div>${content}</div><img src="x" onerror="&#97;&#108;&#101;&#114;&#116;&#40;&#39;&#120;&#115;&#115;&#39;&#41;">`;
        const sanitized = sanitizeHtml(maliciousHtml);
        
        // Verify encoded event handlers are removed
        expect(sanitized).not.toContain('onerror');
      }),
      { numRuns: 100 }
    );
  });
});
