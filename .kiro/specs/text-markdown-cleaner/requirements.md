# Requirements Document

## Introduction

The Text to Markdown Cleaner is a lightweight, client-side web application that converts pasted text and HTML-formatted content into clean, standardized Markdown. The tool provides real-time conversion with a split-panel interface, allowing users to see input and output simultaneously. All processing occurs locally in the browser with no backend dependencies.

## Glossary

- **Markdown**: A lightweight markup language for formatting text
- **HTML**: HyperText Markup Language used for web content
- **Turndown**: A library that converts HTML to Markdown
- **DOMPurify**: A library that sanitizes HTML to prevent XSS attacks
- **Client-side**: Code execution that occurs in the user's browser without server involvement
- **Contenteditable**: HTML attribute allowing in-place text editing
- **Toast notification**: A brief, non-intrusive UI message that appears temporarily

## Requirements

### Requirement 1

**User Story:** As a content creator, I want to paste formatted text and have it automatically converted to Markdown, so that I can quickly prepare content for Markdown-based platforms.

#### Acceptance Criteria

1. WHEN a user pastes HTML-formatted content into the input panel THEN the system SHALL convert it to valid Markdown and display it in the output panel
2. WHEN a user types plain text into the input panel THEN the system SHALL display the text as-is in the output panel
3. WHEN a user pastes content THEN the system SHALL sanitize the input to remove potentially dangerous HTML
4. WHEN the input contains bold or italic formatting THEN the system SHALL preserve this formatting in the Markdown output
5. WHEN the input contains headings (h1–h6) THEN the system SHALL convert them to Markdown heading syntax (#, ##, etc.)

### Requirement 2

**User Story:** As a user, I want real-time conversion as I type or paste, so that I can see the Markdown output immediately without delays.

#### Acceptance Criteria

1. WHEN a user types or pastes content into the input panel THEN the system SHALL update the output panel within 100 milliseconds
2. WHEN the input panel is empty THEN the system SHALL display an empty output panel
3. WHEN a user modifies existing input THEN the system SHALL re-convert and update the output panel in real-time

### Requirement 3

**User Story:** As a user, I want to convert lists and nested structures, so that I can preserve document organization in Markdown format.

#### Acceptance Criteria

1. WHEN the input contains an unordered list THEN the system SHALL convert it to Markdown bullet list syntax (-)
2. WHEN the input contains an ordered list THEN the system SHALL convert it to Markdown numbered list syntax (1., 2., etc.)
3. WHEN the input contains nested lists THEN the system SHALL preserve the nesting structure with proper indentation
4. WHEN the input contains blockquotes THEN the system SHALL convert them to Markdown blockquote syntax (>)

### Requirement 4

**User Story:** As a user, I want to convert code and technical content, so that I can properly format code snippets and inline code in Markdown.

#### Acceptance Criteria

1. WHEN the input contains inline code THEN the system SHALL wrap it in backticks (`)
2. WHEN the input contains code blocks THEN the system SHALL wrap them in triple backticks (```)
3. WHEN the input contains links THEN the system SHALL convert them to Markdown link syntax [text](url)
4. WHEN the input contains images THEN the system SHALL convert them to Markdown image syntax ![alt](url)

### Requirement 5

**User Story:** As a user, I want to manage the converted Markdown output, so that I can copy it to clipboard or save it as a file.

#### Acceptance Criteria

1. WHEN a user clicks the "Copy Markdown" button THEN the system SHALL copy the output to the clipboard and display a "Copied!" toast notification
2. WHEN a user clicks the "Download as .md file" button THEN the system SHALL download the output as a file named with a timestamp (e.g., markdown-YYYYMMDD-HHMMSS.md)
3. WHEN a user clicks the "Clear input" button THEN the system SHALL clear both the input and output panels
4. WHEN the output panel is empty THEN the system SHALL disable the copy and download buttons

### Requirement 6

**User Story:** As a user, I want to control the visual appearance of the application, so that I can use it comfortably in different lighting conditions.

#### Acceptance Criteria

1. WHEN the application loads THEN the system SHALL detect the user's system theme preference (light or dark)
2. WHEN a user clicks the theme toggle button THEN the system SHALL switch between light and dark modes
3. WHEN dark mode is active THEN the system SHALL invert background and text colors for comfortable viewing
4. WHEN the user switches themes THEN the system SHALL persist the preference in local storage

### Requirement 7

**User Story:** As a user, I want a responsive interface, so that I can use the application on desktop, tablet, and mobile devices.

#### Acceptance Criteria

1. WHEN the application is viewed on a mobile device THEN the system SHALL stack the input and output panels vertically
2. WHEN the application is viewed on a desktop THEN the system SHALL display the input and output panels side-by-side
3. WHEN the viewport is resized THEN the system SHALL adjust the layout responsively without breaking functionality
4. WHEN buttons are displayed on mobile THEN the system SHALL ensure they are large enough for touch interaction

### Requirement 8

**User Story:** As a user, I want to convert tables and complex formatting, so that I can preserve structured data in Markdown format.

#### Acceptance Criteria

1. WHEN the input contains an HTML table THEN the system SHALL convert it to Markdown table syntax
2. WHEN the input contains line breaks THEN the system SHALL preserve them as paragraph breaks in Markdown
3. WHEN the input contains multiple paragraphs THEN the system SHALL maintain paragraph separation in the output

### Requirement 9

**User Story:** As a developer, I want clean, modular code organization, so that the application is maintainable and extensible.

#### Acceptance Criteria

1. THE system SHALL organize JavaScript logic into separate modules (converter, clipboard, file operations)
2. THE system SHALL use only vanilla JavaScript without heavy frameworks
3. THE system SHALL include Turndown and DOMPurify as local vendor libraries
4. THE system SHALL provide clear separation between HTML structure, CSS styling, and JavaScript logic
