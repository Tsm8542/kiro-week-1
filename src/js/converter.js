/**
 * Converter Module
 * Handles conversion of HTML and plain text to Markdown
 */

const Converter = (() => {
  // Initialize Turndown instance
  const turndownService = new TurndownService({
    headingStyle: 'atx',
    hr: '---',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    emDelimiter: '*'
  });

  /**
   * Detects if input text is HTML or plain text
   * @param {string} text - Input text to analyze
   * @returns {boolean} - True if input appears to be HTML
   */
  const isHtmlContent = (text) => {
    // Check for common HTML tags and attributes
    const htmlPattern = /<[a-z][\s\S]*>/i;
    return htmlPattern.test(text.trim());
  };

  /**
   * Sanitizes HTML to remove dangerous content
   * Uses DOMPurify library for security
   * @param {string} htmlString - HTML string to sanitize
   * @returns {string} - Sanitized HTML
   */
  const sanitizeHtml = (htmlString) => {
    if (typeof DOMPurify === 'undefined') {
      console.warn('DOMPurify not loaded, returning unsanitized HTML');
      return htmlString;
    }
    return DOMPurify.sanitize(htmlString);
  };

  /**
   * Cleans up Markdown output
   * Removes excessive whitespace and normalizes formatting
   * @param {string} markdownString - Markdown string to clean
   * @returns {string} - Cleaned Markdown
   */
  const cleanMarkdown = (markdownString) => {
    if (!markdownString) return '';

    // Remove trailing whitespace from each line
    let cleaned = markdownString
      .split('\n')
      .map(line => line.trimEnd())
      .join('\n');

    // Remove excessive blank lines (more than 2 consecutive)
    cleaned = cleaned.replace(/\n\n\n+/g, '\n\n');

    // Remove leading/trailing whitespace
    cleaned = cleaned.trim();

    return cleaned;
  };

  /**
   * Converts input text to Markdown
   * Handles both HTML and plain text inputs
   * @param {string} inputText - Input text (HTML or plain text)
   * @param {boolean} isHtml - Optional flag to force HTML interpretation
   * @returns {string} - Converted Markdown
   */
  const convertToMarkdown = (inputText, isHtml = null) => {
    if (!inputText || typeof inputText !== 'string') {
      return '';
    }

    // Determine if input is HTML
    const shouldTreatAsHtml = isHtml !== null ? isHtml : isHtmlContent(inputText);

    let markdown = '';

    if (shouldTreatAsHtml) {
      // Sanitize HTML first
      const sanitized = sanitizeHtml(inputText);
      
      // Convert HTML to Markdown using Turndown
      if (typeof TurndownService === 'undefined') {
        console.warn('Turndown not loaded, returning sanitized HTML');
        return sanitized;
      }
      
      markdown = turndownService.turndown(sanitized);
    } else {
      // For plain text, just return as-is
      markdown = inputText;
    }

    // Clean up the Markdown output
    return cleanMarkdown(markdown);
  };

  // Public API
  return {
    convertToMarkdown,
    sanitizeHtml,
    cleanMarkdown,
    isHtmlContent
  };
})();
