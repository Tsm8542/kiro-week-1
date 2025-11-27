# Testing Documentation

This document provides comprehensive instructions for running unit tests and property-based tests for the Text to Markdown Cleaner application.

## Overview

The Text to Markdown Cleaner uses a dual testing approach:

- **Unit Tests**: Verify specific examples, edge cases, and error conditions
- **Property-Based Tests**: Verify universal properties that should hold across all inputs

Together, these approaches provide comprehensive coverage: unit tests catch concrete bugs, while property tests verify general correctness.

## Test Structure

Tests are organized by module:

```
tests/
├── converter.test.js       # Converter module tests
├── clipboard.test.js       # Clipboard module tests
├── file.test.js            # File operations tests
├── app.test.js             # Application orchestration tests
└── properties/
    ├── sanitization.property.js
    ├── roundtrip.property.js
    ├── formatting.property.js
    ├── responsiveness.property.js
    ├── emptyinput.property.js
    ├── links-images.property.js
    ├── codeblocks.property.js
    ├── tables.property.js
    ├── clipboard.property.js
    ├── filedownload.property.js
    ├── theme.property.js
    └── responsive-layout.property.js
```

## Prerequisites

### For Unit Tests

Node.js and npm are required:

```bash
# Check if Node.js is installed
node --version
npm --version

# If not installed, download from https://nodejs.org/
```

### For Property-Based Tests

The same Node.js and npm setup is required. Property-based tests use the `fast-check` library.

## Installation

1. Install dependencies:

```bash
npm install
```

This installs:
- `vitest` - Unit test framework
- `fast-check` - Property-based testing library
- `jsdom` - DOM simulation for browser APIs

## Running Unit Tests

### Run All Unit Tests

```bash
npm test
```

Or with watch mode for development:

```bash
npm test -- --watch
```

### Run Specific Test File

```bash
npm test -- converter.test.js
npm test -- clipboard.test.js
npm test -- file.test.js
npm test -- app.test.js
```

### Run Tests with Coverage

```bash
npm test -- --coverage
```

This generates a coverage report showing:
- Line coverage
- Branch coverage
- Function coverage
- Statement coverage

### Unit Test Examples

#### Converter Module Tests

```bash
npm test -- converter.test.js
```

Tests include:
- HTML to Markdown conversion
- Plain text pass-through
- HTML sanitization
- Formatting preservation (bold, italic, headings)
- List conversion (ordered and unordered)
- Link and image conversion
- Code block handling
- Table conversion
- Edge cases (empty input, malformed HTML, whitespace-only input)

#### Clipboard Module Tests

```bash
npm test -- clipboard.test.js
```

Tests include:
- Successful copy to clipboard
- Toast notification display
- Clipboard API error handling
- Fallback behavior when API unavailable

#### File Operations Tests

```bash
npm test -- file.test.js
```

Tests include:
- Filename generation with correct timestamp format
- Download blob creation
- File content accuracy
- Error handling

#### App Module Tests

```bash
npm test -- app.test.js
```

Tests include:
- Application initialization
- Input event handling and conversion
- Copy button functionality
- Download button functionality
- Clear button functionality
- Button state management
- Theme toggle and persistence

## Running Property-Based Tests

### Run All Property-Based Tests

```bash
npm run test:properties
```

Or individually:

```bash
npm test -- properties/
```

### Run Specific Property Test

```bash
npm test -- properties/sanitization.property.js
npm test -- properties/roundtrip.property.js
npm test -- properties/formatting.property.js
npm test -- properties/responsiveness.property.js
npm test -- properties/emptyinput.property.js
npm test -- properties/links-images.property.js
npm test -- properties/codeblocks.property.js
npm test -- properties/tables.property.js
npm test -- properties/clipboard.property.js
npm test -- properties/filedownload.property.js
npm test -- properties/theme.property.js
npm test -- properties/responsive-layout.property.js
```

### Property-Based Test Details

Each property-based test runs 100+ iterations with randomly generated inputs:

#### Property 1: HTML Sanitization Removes Dangerous Content
**File**: `properties/sanitization.property.js`
**Validates**: Requirements 1.3

Generates random HTML with dangerous content (script tags, event handlers, etc.) and verifies the sanitized output contains no executable code.

```bash
npm test -- properties/sanitization.property.js
```

#### Property 2: Markdown Round-Trip Consistency
**File**: `properties/roundtrip.property.js`
**Validates**: Requirements 1.1, 1.2

Generates valid Markdown, converts to HTML and back, verifies equivalence.

```bash
npm test -- properties/roundtrip.property.js
```

#### Property 3: Formatting Preservation
**File**: `properties/formatting.property.js`
**Validates**: Requirements 1.4, 1.5, 3.1, 3.2, 3.3

Generates HTML with various formatting (bold, italic, headings, lists) and verifies Markdown syntax is correct.

```bash
npm test -- properties/formatting.property.js
```

#### Property 4: Real-Time Conversion Responsiveness
**File**: `properties/responsiveness.property.js`
**Validates**: Requirements 2.1

Measures conversion time for various inputs and verifies < 100ms.

```bash
npm test -- properties/responsiveness.property.js
```

#### Property 5: Empty Input Handling
**File**: `properties/emptyinput.property.js`
**Validates**: Requirements 2.2

Generates empty and whitespace-only inputs, verifies empty output.

```bash
npm test -- properties/emptyinput.property.js
```

#### Property 6: Link and Image Conversion
**File**: `properties/links-images.property.js`
**Validates**: Requirements 4.3, 4.4

Generates HTML links and images, verifies correct Markdown syntax.

```bash
npm test -- properties/links-images.property.js
```

#### Property 7: Code Block Preservation
**File**: `properties/codeblocks.property.js`
**Validates**: Requirements 4.1, 4.2

Generates code blocks, verifies triple backtick wrapping.

```bash
npm test -- properties/codeblocks.property.js
```

#### Property 8: Table Conversion
**File**: `properties/tables.property.js`
**Validates**: Requirements 8.1

Generates HTML tables, verifies valid Markdown table format.

```bash
npm test -- properties/tables.property.js
```

#### Property 9: Clipboard Copy Success
**File**: `properties/clipboard.property.js`
**Validates**: Requirements 5.1

Verifies clipboard copy succeeds for non-empty content.

```bash
npm test -- properties/clipboard.property.js
```

#### Property 10: File Download Generation
**File**: `properties/filedownload.property.js`
**Validates**: Requirements 5.2

Verifies filename format and content accuracy.

```bash
npm test -- properties/filedownload.property.js
```

#### Property 11: Theme Persistence
**File**: `properties/theme.property.js`
**Validates**: Requirements 6.4

Verifies theme preference persists across reloads.

```bash
npm test -- properties/theme.property.js
```

#### Property 12: Responsive Layout Adaptation
**File**: `properties/responsive-layout.property.js`
**Validates**: Requirements 7.1, 7.2, 7.3

Tests layout at various viewport widths.

```bash
npm test -- properties/responsive-layout.property.js
```

## Test Coverage

### Current Coverage Goals

- **Converter Module**: 95%+ coverage
- **Clipboard Module**: 90%+ coverage
- **File Module**: 90%+ coverage
- **App Module**: 85%+ coverage
- **Overall**: 90%+ coverage

### Viewing Coverage Reports

After running tests with coverage:

```bash
npm test -- --coverage
```

Coverage reports are generated in:
- Terminal output (summary)
- `coverage/` directory (detailed HTML report)

Open `coverage/index.html` in a browser for interactive coverage visualization.

## Continuous Integration

### Running All Tests

```bash
npm run test:all
```

This runs:
1. All unit tests
2. All property-based tests
3. Coverage report generation

### Pre-commit Testing

Before committing code:

```bash
npm run test:pre-commit
```

This ensures:
- All tests pass
- No console errors
- Coverage thresholds met

## Debugging Tests

### Run Tests in Debug Mode

```bash
node --inspect-brk ./node_modules/.bin/vitest
```

Then open `chrome://inspect` in Chrome DevTools.

### Run Single Test

```bash
npm test -- --reporter=verbose converter.test.js
```

### Increase Verbosity

```bash
npm test -- --reporter=verbose
```

## Troubleshooting

### Tests Fail with "Cannot find module"

Ensure dependencies are installed:

```bash
npm install
```

### Clipboard API Tests Fail

Clipboard tests require a secure context (HTTPS or localhost). In test environment, use mocked Clipboard API.

### Property Tests Timeout

If property tests timeout, reduce iteration count in test configuration:

```javascript
// In property test file
fc.assert(
  fc.property(fc.string(), (input) => {
    // test logic
  }),
  { numRuns: 50 } // Reduce from 100 to 50
);
```

### Coverage Below Threshold

Identify uncovered lines:

```bash
npm test -- --coverage
# Open coverage/index.html to see uncovered lines
```

Add tests for uncovered branches.

## Best Practices

1. **Run tests frequently** during development
2. **Use watch mode** for faster feedback: `npm test -- --watch`
3. **Check coverage** regularly: `npm test -- --coverage`
4. **Write tests first** for new features (TDD approach)
5. **Keep tests focused** - one assertion per test when possible
6. **Use descriptive names** - test names should explain what is being tested
7. **Test edge cases** - empty inputs, large inputs, malformed data
8. **Property tests** should run 100+ iterations for confidence

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [fast-check Documentation](https://github.com/dubzzz/fast-check)
- [Property-Based Testing Guide](https://hypothesis.works/articles/what-is-property-based-testing/)
- [Testing Best Practices](https://testingjavascript.com/)

## Support

For test-related issues or questions, please refer to the main README.md or open an issue on the repository.
