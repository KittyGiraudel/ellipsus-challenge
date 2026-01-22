# Ellipsus engineering coding challenge
Your goal is to write a spell checker extension for the Tiptap editor.

The heavy-lifting of checking spellings can be delegated to a library. We recommend using Hunspell—there are several implementations available for the browser, as well as dictionaries; it’s what we use at Ellipsus! What we’ll evaluate is the design of the integration with the editor and the choices made to implement it.

## Delivery requirements
- The checker can be toggled on and off.
- A few dictionaries/languages are available and it is possible to switch between them.
- Misspelled words are visually indicated
- Right-clicking a word brings up a list of spelling suggestions. Choosing a suggestion replaces the misspelled word.

