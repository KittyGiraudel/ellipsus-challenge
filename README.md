# Tiptap Spell Checker

A lightweight React application featuring a Tiptap editor with spell checking functionality.

## Features

- **Spell Check Button**: Click to check and highlight misspelled words in the editor
- **Visual Highlighting**: Misspelled words are highlighted with a red background and underline
- **English Dictionary**: Uses Hunspell (via nspell) with English dictionary support
- **Toggle Highlighting**: Enable/disable spell check highlighting

## Getting Started

### Installation

Install dependencies:

```bash
npm install
```

### Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build

Build for production:

```bash
npm run build
```

## Usage

1. Type or paste text into the editor
2. Click the "Spell Check" button to check for misspelled words
3. Misspelled words will be highlighted in red
4. Use the toggle button to enable/disable highlighting

## Implementation Details

- **Spell Checker**: Uses `typo-js` library with built-in English (en_US) dictionary for spell checking
- **Tiptap Extension**: Custom extension that uses ProseMirror decorations to highlight misspelled words
- **Word Extraction**: Extracts words using regex pattern matching to identify misspelled words

## Future Enhancements

- Right-click context menu with spelling suggestions
- Support for multiple languages/dictionaries
- Real-time spell checking as you type
- Custom dictionary support
