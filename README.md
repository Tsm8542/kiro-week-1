# Text to Markdown Cleaner

A lightweight, client-side web application that converts pasted text and HTML-formatted content into clean, standardized Markdown. All processing occurs locally in the browser with no backend dependencies.

## Features

- **Real-time Conversion**: See Markdown output instantly as you type or paste
- **HTML to Markdown**: Automatically converts HTML-formatted content to clean Markdown
- **Smart Sanitization**: Removes dangerous HTML while preserving safe formatting
- **Format Preservation**: Maintains bold, italic, headings, lists, code blocks, tables, links, and images
- **Copy to Clipboard**: One-click copying of converted Markdown
- **Download as File**: Save output as a timestamped `.md` file
- **Light/Dark Mode**: Automatic system theme detection with manual toggle
- **Fully Responsive**: Works seamlessly on desktop, tablet, and mobile devices
- **No Dependencies**: Pure vanilla JavaScript with local vendor libraries

## Installation

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No build tools or Node.js required

### Setup

1. Clone or download the repository:
```bash
git clone <repository-url>
cd text-markdown-cleaner
```

2. Open `index.html` in your web browser:
```bash
# On macOS
open index.html

# On Windows
start index.html

# Or simply double-click index.html in your file explorer
```

That's it! The application is ready to use.

## How to Run Locally

### Using a Local Server (Recommended)

For best results, serve the files through a local web server:

**Using Python 3:**
```bash
python -m http.server 8000
```

**Using Python 2:**
```bash
python -m SimpleHTTPServer 8000
```

**Using Node.js (http-server):**
```bash
npx http-server
```

Then open `http://localhost:8000` in your browser.

### Direct File Access

You can also open `index.html` directly in your browser by double-clicking it or using:
```bash
file:///path/to/index.html
```

## Usage

1. **Paste Content**: Click in the input panel and paste HTML or plain text
2. **View Output**: The Markdown output appears instantly in the right panel
3. **Copy**: Click "Copy Markdown" to copy the output to your clipboard
4. **Download**: Click "Download as .md file" to save as a file
5. **Clear**: Click "Clear input" to reset both panels
6. **Toggle Theme**: Click the theme button in the header to switch between light and dark modes

## Supported Conversions

- **Text Formatting**: Bold, italic, underline
- **Headings**: H1 through H6
- **Lists**: Unordered and ordered lists with nesting
- **Code**: Inline code and code blocks
- **Links**: Anchor tags to Markdown links
- **Images**: Image tags to Markdown image syntax
- **Tables**: HTML tables to Markdown table format
- **Blockquotes**: Block quotes to Markdown syntax
- **Paragraphs**: Proper paragraph separation

## Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | Latest | ✅ Fully Supported |
| Firefox | Latest | ✅ Fully Supported |
| Safari | Latest | ✅ Fully Supported |
| Edge | Latest | ✅ Fully Supported |
| Opera | Latest | ✅ Fully Supported |

**Minimum Requirements:**
- ES6 JavaScript support
- Clipboard API support (for copy functionality)
- LocalStorage support (for theme persistence)

## Project Structure

```
text-markdown-cleaner/
├── index.html              # Main HTML structure
├── src/
│   ├── css/
│   │   └── styles.css      # Styling and responsive layout
│   └── js/
│       ├── app.js          # Main application orchestration
│       ├── converter.js    # HTML to Markdown conversion logic
│       ├── clipboard.js    # Clipboard operations
│       └── file.js         # File download operations
├── vendor/
│   ├── turndown.min.js     # HTML to Markdown library
│   └── dompurify.min.js    # HTML sanitization library
├── README.md               # This file
└── TESTING.md              # Testing documentation
```

## Technologies Used

- **Turndown**: Converts HTML to Markdown
- **DOMPurify**: Sanitizes HTML to prevent XSS attacks
- **Vanilla JavaScript**: No frameworks or heavy dependencies
- **CSS3**: Flexbox for responsive layout
- **LocalStorage**: For theme preference persistence
- **Clipboard API**: For copy-to-clipboard functionality

## Performance

- **Conversion Speed**: < 100ms for typical inputs
- **Memory Efficient**: Minimal memory footprint
- **No Network Requests**: All processing is local
- **Debounced Input**: Prevents excessive re-rendering

## Accessibility

- Semantic HTML structure
- ARIA labels for interactive elements
- Keyboard navigation support
- High contrast in both light and dark modes
- Toast notifications for user feedback

## License

MIT License - Feel free to use and modify as needed.

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## Support

For issues, questions, or suggestions, please open an issue on the repository.
