# Tiptap Spell Checker

A lightweight React application featuring a Tiptap editor with spell checking functionality.

## Features

- **Language Selector**: Choose between no spellchecking and multiple dictionaries
- **Visual Highlighting**: Misspelled words are highlighted with a red background and underline
- **Dictionaries**: Uses Hunspell dictionaries (via `typo-js`) with English (US) and Spanish support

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
2. Use the language selector to pick:
   - "No spellchecking" to disable highlighting
   - "English (US)" or "Spanish" to enable spellchecking
3. Misspelled words will be highlighted in red

## Implementation Details

- **Spell Checker**: Uses `typo-js` library and Hunspell dictionaries loaded from `public/dictionaries`
- **Tiptap Extension**: Custom extension that uses ProseMirror decorations to highlight misspelled words
- **Word Extraction**: Extracts words using regex pattern matching to identify misspelled words

The dictionaries are organized under:

- `public/dictionaries/en_US` for the English (US) dictionary
- `public/dictionaries/es_ES` for a small demo Spanish dictionary

To add another language:

1. Create a new directory under `public/dictionaries/<LANG_CODE>`
2. Add matching `<LANG_CODE>.aff` and `<LANG_CODE>.dic` files
3. Extend the `LanguageCode` union in `spellChecker.ts` and add an `<option>` in the language selector in `App.tsx`

## Future Enhancements

- Right-click context menu with spelling suggestions
- Real-time spell checking as you type
- Custom dictionary support
