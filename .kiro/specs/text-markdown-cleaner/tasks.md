# Implementation Plan

- [x] 1. Set up project structure and vendor libraries





  - Create directory structure: /src/css, /src/js, /vendor
  - Download and place turndown.min.js in /vendor
  - Download and place dompurify.min.js in /vendor
  - Create index.html with basic structure
  - _Requirements: 9.3, 9.4_

- [x] 2. Create HTML structure and styling




  - [x] 2.1 Build index.html with split-panel layout

    - Header with title and theme toggle button
    - Input panel (contenteditable div)
    - Output panel (pre/code block)
    - Button bar (Copy, Download, Clear)
    - Toast notification container
    - _Requirements: 1.1, 5.1, 5.2, 5.3, 6.1_


  - [x] 2.2 Create CSS styling (styles.css)





    - Light and dark mode color schemes
    - Split-panel layout (flexbox)
    - Responsive design (mobile vertical stack, desktop side-by-side)
    - Button styling and hover states
    - Toast notification styling
    - _Requirements: 6.1, 6.3, 7.1, 7.2, 7.3, 7.4_

  - [x] 2.3 Write unit tests for CSS responsiveness





    - Test layout stacking on mobile viewport
    - Test side-by-side layout on desktop viewport
    - _Requirements: 7.1, 7.2, 7.3_

- [-] 3. Implement converter module


  - [x] 3.1 Create converter.js with core conversion logic



    - Implement convertToMarkdown(inputText, isHtml) function
    - Implement sanitizeHtml(htmlString) function using DOMPurify
    - Implement cleanMarkdown(markdownString) function
    - Handle HTML detection logic
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

  - [x] 3.2 Write property test for HTML sanitization





    - **Property 1: HTML Sanitization Removes Dangerous Content**
    - **Validates: Requirements 1.3**

  - [x] 3.3 Write property test for formatting preservation




    - **Property 3: Formatting Preservation**
    - **Validates: Requirements 1.4, 1.5, 3.1, 3.2, 3.3**

  - [x] 3.4 Write property test for link and image conversion





    - **Property 6: Link and Image Conversion**
    - **Validates: Requirements 4.3, 4.4**

  - [x] 3.5 Write property test for code block preservation





    - **Property 7: Code Block Preservation**
    - **Validates: Requirements 4.1, 4.2**

  - [x] 3.6 Write property test for table conversion






    - **Property 8: Table Conversion**
    - **Validates: Requirements 8.1**

  - [x] 3.7 Write unit tests for converter edge cases





    - Test empty input handling
    - Test whitespace-only input
    - Test malformed HTML
    - Test mixed content (lists + paragraphs + code)
    - _Requirements: 2.2, 8.2, 8.3_

- [x] 4. Implement clipboard module




  - [x] 4.1 Create clipboard.js with copy functionality

    - Implement copyToClipboard(text) function using Clipboard API
    - Implement showCopiedToast() function
    - Handle clipboard API errors gracefully
    - _Requirements: 5.1_

  - [x] 4.2 Write property test for clipboard copy success





    - **Property 9: Clipboard Copy Success**
    - **Validates: Requirements 5.1**
-

  - [x] 4.3 Write unit tests for clipboard operations




    - Test successful copy to clipboard
    - Test error handling when Clipboard API unavailable
    - _Requirements: 5.1_

- [x] 5. Implement file operations module




  - [x] 5.1 Create file.js with download functionality

    - Implement downloadMarkdown(content) function
    - Implement generateFilename() function with timestamp
    - Create blob and trigger download
    - _Requirements: 5.2_

  - [x] 5.2 Write property test for file download generation






    - **Property 10: File Download Generation**
    - **Validates: Requirements 5.2**


  - [x] 5.3 Write unit tests for file operations




    - Test filename generation format
    - Test download blob creation
    - _Requirements: 5.2_

- [x] 6. Implement theme management




  - [x] 6.1 Create theme toggle functionality in app.js

    - Implement toggleTheme() function
    - Detect system theme preference on load
    - Persist theme preference to localStorage
    - Apply theme to DOM elements
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [x]* 6.2 Write property test for theme persistence


    - **Property 11: Theme Persistence**
    - **Validates: Requirements 6.4**



  - [ ]* 6.3 Write unit tests for theme operations
    - Test theme toggle switches between light and dark
    - Test localStorage persistence
    - Test system preference detection
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 7. Implement main application orchestration




  - [x] 7.1 Create app.js with event handling and orchestration

    - Implement init() function to initialize application
    - Implement handleInput(event) for real-time conversion
    - Implement handleCopy(), handleDownload(), handleClear() button handlers
    - Implement updateOutput(markdown) to update output panel
    - Implement updateButtonStates() to enable/disable buttons
    - Add debouncing to conversion for performance
    - _Requirements: 2.1, 2.3, 5.1, 5.2, 5.3_



  - [ ]* 7.2 Write property test for real-time conversion responsiveness
    - **Property 4: Real-Time Conversion Responsiveness**


    - **Validates: Requirements 2.1**

  - [ ]* 7.3 Write property test for empty input handling
    - **Property 5: Empty Input Handling**


    - **Validates: Requirements 2.2**

  - [ ]* 7.4 Write unit tests for app orchestration
    - Test input event triggers conversion
    - Test copy button copies to clipboard
    - Test download button triggers file download
    - Test clear button resets both panels
    - Test button states update correctly
    - _Requirements: 2.1, 2.3, 5.1, 5.2, 5.3_

- [x] 8. Checkpoint - Ensure all tests pass






  - Ensure all tests pass, ask the user if questions arise.


- [ ]* 8.1 Write integration tests for full workflows
  - Test paste HTML → convert → copy workflow
  - Test paste HTML → convert → download workflow
  - Test theme toggle affects all UI elements

  - Test clear button resets state
  - _Requirements: 1.1, 5.1, 5.2, 5.3, 6.2_



- [ ]* 8.2 Write property test for markdown round-trip consistency
  - **Property 2: Markdown Round-Trip Consistency**

  - **Validates: Requirements 1.1, 1.2**

- [x]* 8.3 Write property test for responsive layout adaptation

  - **Property 12: Responsive Layout Adaptation**
  - **Validates: Requirements 7.1, 7.2, 7.3**

- [x] 9. Final Checkpoint - Ensure all tests pass




  - Ensure all tests pass, ask the user if questions arise.

- [x] 10. Create documentation





  - [x] 10.1 Create README.md with project overview


    - Installation instructions
    - How to run locally
    - Feature overview
    - Browser compatibility
    - _Requirements: 9.1, 9.2, 9.3, 9.4_

  - [x] 10.2 Create TESTING.md with test instructions


    - How to run unit tests
    - How to run property-based tests
    - Test coverage information
    - _Requirements: 9.1, 9.2_
