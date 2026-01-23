# Tiptap Spell Checker

A lightweight React application featuring a Tiptap editor with spell checking functionality.

## Features

- Language Selector: Choose between no spellchecking and multiple dictionaries
- Visual Highlighting: Misspelled words are highlighted with a red background and underline
- Word Suggestions: Misspelled words can be replaced with possible suggestions
- Dictionaries: Uses Hunspell dictionaries with English (US), Spanish and French support
- Accessible: WCAG 2.1 compliant with full keyboard support

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Build

```bash
npm run build
```

## Usage

1. Type or paste text into the editor
2. Use the language selector to pick:
   - “No spellchecking” to disable highlighting
   - “English (US)”, “Spanish” or “French” to enable spellchecking
3. Misspelled words will be highlighted in red
4. Click a word to get provided some suggestions and possibly replace it with one of them 

## Implementation Details

- Spell Checker: Uses `typo-js` library and Hunspell dictionaries loaded from `public/dictionaries`
- Tiptap Extension: Custom extension that uses ProseMirror decorations to highlight misspelled words
- Word Extraction: Extracts words using regex pattern matching to identify misspelled words

To add another language:

1. Create a new directory under `public/dictionaries/<LANG_CODE>`
2. Add matching `<LANG_CODE>.aff` and `<LANG_CODE>.dic` files (see [wooorm/dictionaries](https://github.com/wooorm/dictionaries/blob/main/dictionaries/))
3. Extend the `LanguageCode` union in `spellChecker.ts` and add an `<option>` in the language selector in `App.tsx`
