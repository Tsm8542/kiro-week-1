# Design Document

## Overview

The Text to Markdown Cleaner is a client-side web application that provides real-time conversion of HTML and plain text to Markdown. The application uses a split-panel interface with the input on the left and output on the right. All conversion happens in the browser using Turndown for HTML-to-Markdown conversion and DOMPurify for input sanitization. The application supports light and dark modes, is fully responsive, and requires no backend or build tools.

## Architecture

The application follows a modular architecture with clear separation of concerns:

```
┌─────────────────────────────────────────┐
│         HTML Interface (index.html)     │
├─────────────────────────────────────────┤
│  Input Panel  │  Output Panel           │
│  (editable)   │  (read-only)            │
├─────────────────────────────────────────┤
│  Button Controls (Copy, Download, Clear)│
└─────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────┐
│      JavaScript Application Layer       │
├─────────────────────────────────────────┤
│ app.js (orchestration & event handling) │
│ converter.js (HTML→MD conversion logic) │
│ clipboard.js (copy operations)          │
│ file.js (download operations)           │
└─────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────┐
│      Vendor Libraries (Local)           │
├─────────────────────────────────────────┤
│ turndown.min.js (HTML→Markdown)         │
│ dompurify.min.js (HTML sanitization)    │
└─────────────────────────────────────────┘
```

## Components and Interfaces

### 1. HTML Structure (index.html)
- Header with title and theme toggle button
- Split-panel container with input and output areas
- Input panel: contenteditable div or textarea for user input
- Output panel: pre/code block for Markdown display
- Button bar: Copy, Download, Clear buttons
- Toast notification container for feedback messages

### 2. Converter Module (converter.js)
**Interface:**
```javascript
const Converter = {
  convertToMarkdown(inputText, isHtml) → string,
  sanitizeHtml(htmlString) → string,
  cleanMarkdown(markdownString) → string
}
```

**Responsibilities:**
- Detect if input is HTML or plain text
- Use DOMPurify to sanitize HTML input
- Use Turndown to convert HTML to Markdown
- Clean up Markdown output (remove double spaces, trailing spaces, etc.)
- Handle edge cases (empty input, malformed HTML)

### 3. Clipboard Module (clipboard.js)
**Interface:**
```javascript
const Clipboard = {
  copyToClipboard(text) → Promise<boolean>,
  showCopiedToast() → void
}
```

**Responsibilities:**
- Copy Markdown text to clipboard using Clipboard API
- Show toast notification on success
- Handle clipboard API errors gracefully

### 4. File Module (file.js)
**Interface:**
```javascript
const FileOps = {
  downloadMarkdown(content) → void,
  generateFilename() → string
}
```

**Responsibilities:**
- Generate timestamped filename (markdown-YYYYMMDD-HHMMSS.md)
- Create blob and trigger download
- Handle download errors

### 5. App Module (app.js)
**Interface:**
```javascript
const App = {
  init() → void,
  handleInput(event) → void,
  handleCopy() → void,
  handleDownload() → void,
  handleClear() → void,
  toggleTheme() → void,
  updateOutput(markdown) → void,
  updateButtonStates() → void
}
```

**Responsibilities:**
- Initialize application on page load
- Attach event listeners to input, buttons, and theme toggle
- Orchestrate conversion flow
- Manage UI state (button enable/disable)
- Handle theme persistence in localStorage

## Data Models

### Input Data
```
{
  rawInput: string,           // User's input text
  isHtml: boolean,            // Whether input is HTML
  sanitized: string,          // Sanitized HTML (if applicable)
  markdown: string            // Converted Markdown output
}
```

### Theme State
```
{
  isDarkMode: boolean,        // Current theme
  preference: string          // 'light' | 'dark' | 'system'
}
```

## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: HTML Sanitization Removes Dangerous Content
*For any* HTML input containing script tags, event handlers, or other dangerous attributes, the sanitized output SHALL NOT contain executable code or dangerous attributes.
**Validates: Requirements 1.3**

### Property 2: Markdown Round-Trip Consistency
*For any* valid Markdown output, if that Markdown is pasted back as input, the system SHALL produce equivalent Markdown (allowing for minor formatting normalization).
**Validates: Requirements 1.1, 1.2**

### Property 3: Formatting Preservation
*For any* HTML input containing bold, italic, headings, or lists, the converted Markdown SHALL preserve these formatting elements using appropriate Markdown syntax.
**Validates: Requirements 1.4, 1.5, 3.1, 3.2, 3.3**

### Property 4: Real-Time Conversion Responsiveness
*For any* user input event (typing or pasting), the output panel SHALL update within 100 milliseconds.
**Validates: Requirements 2.1**

### Property 5: Empty Input Handling
*For any* empty or whitespace-only input, the output panel SHALL be empty or contain only whitespace.
**Validates: Requirements 2.2**

### Property 6: Link and Image Conversion
*For any* HTML input containing anchor tags or img tags, the converted Markdown SHALL use proper link syntax [text](url) and image syntax ![alt](url).
**Validates: Requirements 4.3, 4.4**

### Property 7: Code Block Preservation
*For any* HTML input containing code or pre tags, the converted Markdown SHALL wrap the content in triple backticks.
**Validates: Requirements 4.1, 4.2**

### Property 8: Table Conversion
*For any* HTML table input, the converted Markdown SHALL produce a valid Markdown table with proper pipe delimiters and header separation.
**Validates: Requirements 8.1**

### Property 9: Clipboard Copy Success
*For any* non-empty Markdown output, clicking the copy button SHALL successfully copy the content to the system clipboard.
**Validates: Requirements 5.1**

### Property 10: File Download Generation
*For any* download operation, the generated filename SHALL follow the pattern markdown-YYYYMMDD-HHMMSS.md and the file SHALL contain the exact Markdown output.
**Validates: Requirements 5.2**

### Property 11: Theme Persistence
*For any* theme change, the preference SHALL be persisted in localStorage and restored on page reload.
**Validates: Requirements 6.4**

### Property 12: Responsive Layout Adaptation
*For any* viewport width, the layout SHALL adapt appropriately (vertical stack on mobile, side-by-side on desktop) without breaking functionality.
**Validates: Requirements 7.1, 7.2, 7.3**

## Error Handling

- **Invalid HTML**: DOMPurify will sanitize; Turndown will handle gracefully
- **Clipboard API unavailable**: Show fallback message, suggest manual copy
- **Large input**: Implement debouncing to prevent performance issues
- **Malformed Markdown**: Clean output to ensure valid formatting
- **Download failures**: Show error toast notification

## Testing Strategy

### Unit Testing
- Test converter module with various HTML inputs (bold, italic, headings, lists, links, images, code blocks, tables)
- Test file module filename generation with different timestamps
- Test clipboard module with mock Clipboard API
- Test theme toggle persistence in localStorage
- Test edge cases: empty input, whitespace-only input, malformed HTML

### Property-Based Testing
Using fast-check or similar library:
- **Property 1**: Generate HTML with dangerous content; verify sanitization removes it
- **Property 2**: Generate valid Markdown; convert to HTML and back; verify equivalence
- **Property 3**: Generate HTML with formatting; verify Markdown syntax is correct
- **Property 4**: Measure conversion time; verify < 100ms
- **Property 5**: Generate empty/whitespace inputs; verify empty output
- **Property 6**: Generate HTML links and images; verify Markdown syntax
- **Property 7**: Generate code blocks; verify triple backtick wrapping
- **Property 8**: Generate HTML tables; verify Markdown table format
- **Property 9**: Verify clipboard copy succeeds for non-empty content
- **Property 10**: Verify filename format and content accuracy
- **Property 11**: Verify theme preference persists across reloads
- **Property 12**: Test layout at various viewport widths

### Integration Testing
- Test full workflow: paste HTML → convert → copy → verify clipboard
- Test full workflow: paste HTML → convert → download → verify file
- Test theme toggle affects all UI elements
- Test clear button resets both panels and button states
- Test real-time conversion with rapid input changes
