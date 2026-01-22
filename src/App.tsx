import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { useEffect, useState } from "react"

import { SpellCheckExtension } from "./extensions/SpellCheckExtension"
import { SpellChecker } from "./utils/spellChecker"

import "./App.css"

interface SelectedWord {
    word: string
    from: number
    to: number
}

function App() {
    const [spellChecker] = useState(() => new SpellChecker())
    const [isSpellCheckEnabled, setIsSpellCheckEnabled] = useState(false)
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")
    const [selectedWord, setSelectedWord] = useState<SelectedWord | null>(null)
    const [suggestions, setSuggestions] = useState<string[]>([])

    const editor = useEditor({
        extensions: [
            StarterKit,
            SpellCheckExtension.configure({
                spellChecker,
                enabled: isSpellCheckEnabled,
                onWordClick: (word, from, to) => {
                    console.log("onWordClick called with:", { word, from, to })
                    setSelectedWord({ word, from, to })
                    const wordSuggestions = spellChecker.suggest(word)
                    console.log("Suggestions:", wordSuggestions)
                    setSuggestions(wordSuggestions)
                },
            }),
        ],
        content:
            "<p>Hello, this is a test. Try typing some misspelled words like “helo” or “wrld”.</p>",
    })

    useEffect(() => {
        setStatus("loading")
        spellChecker
            .initialize()
            .then(() => setStatus("ready"))
            .catch((err) => {
                console.error("Failed to initialize spell checker:", err)
                setStatus("error")
            })
    }, [spellChecker])

    // Delegated click handler for .misspelled elements
    useEffect(() => {
        if (!editor || !isSpellCheckEnabled || !spellChecker.isInitialized()) return

        const handleClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement

            // Find the .misspelled element (could be the target or a parent)
            const misspelledElement = target.closest(".misspelled") as HTMLElement | null
            if (!misspelledElement) return

            // Get the word and position from data attributes
            const word = misspelledElement.dataset.word
            const fromStr = misspelledElement.dataset.from
            const toStr = misspelledElement.dataset.to

            if (!word || !fromStr || !toStr) {
                return
            }

            const from = parseInt(fromStr, 10)
            const to = parseInt(toStr, 10)

            if (Number.isNaN(from) || Number.isNaN(to)) {
                return
            }

            setSelectedWord({ word, from, to })
            const wordSuggestions = spellChecker.suggest(word)
            setSuggestions(wordSuggestions)
            event.preventDefault()
            event.stopPropagation()
        }

        const editorElement = editor.view.dom
        editorElement.addEventListener("click", handleClick, true)

        console.log("Added click listener to editor element")

        return () => {
            editorElement.removeEventListener("click", handleClick, true)
        }
    }, [editor, isSpellCheckEnabled, spellChecker])

    const handleToggleSpellCheck = () => {
        const newState = !isSpellCheckEnabled
        setIsSpellCheckEnabled(newState)

        // Clear selection when disabling
        if (!newState) {
            setSelectedWord(null)
            setSuggestions([])
        }

        // Update extension options and force update
        if (editor) {
            const spellCheckExt = editor.extensionManager.extensions.find(
                (ext) => ext.name === "spellCheck",
            )
            if (spellCheckExt) {
                // Preserve the callback when updating options
                spellCheckExt.options.enabled = newState
                // Ensure the callback is still set
                if (!spellCheckExt.options.onWordClick) {
                    spellCheckExt.options.onWordClick = (
                        word: string,
                        from: number,
                        to: number,
                    ) => {
                        console.log("onWordClick called with:", { word, from, to })
                        setSelectedWord({ word, from, to })
                        const wordSuggestions = spellChecker.suggest(word)
                        console.log("Suggestions:", wordSuggestions)
                        setSuggestions(wordSuggestions)
                    }
                }
            }

            const { tr } = editor.state
            tr.setMeta("spellCheck", true)
            editor.view.dispatch(tr)
        }
    }

    const handleReplaceWord = (replacement: string) => {
        if (!editor || !selectedWord) return

        const { from, to } = selectedWord
        editor.chain().focus().setTextSelection({ from, to }).insertContent(replacement).run()

        // Clear selection after replacement
        setSelectedWord(null)
        setSuggestions([])
    }

    const handleClosePanel = () => {
        setSelectedWord(null)
        setSuggestions([])
    }

    if (!editor) {
        return null
    }

    return (
        <div className="app">
            <h1>Tiptap Spell Checker</h1>
            <div className="controls">
                <button
                    type="button"
                    className="spell-check-button"
                    onClick={handleToggleSpellCheck}
                    disabled={status !== "ready"}
                    style={{
                        background: isSpellCheckEnabled ? "#4caf50" : "#f44336",
                        marginLeft: "0.5rem",
                    }}
                >
                    {isSpellCheckEnabled ? "Disable" : "Enable"} Highlighting
                </button>
            </div>
            <div className="main-content">
                <div className="editor-container">
                    <EditorContent editor={editor} />
                </div>
                {selectedWord && (
                    <div className="suggestions-panel">
                        <div className="suggestions-header">
                            <h2>Suggestions for “{selectedWord.word}”</h2>
                            <button
                                type="button"
                                className="close-button"
                                onClick={handleClosePanel}
                                aria-label="Close suggestions"
                            >
                                ×
                            </button>
                        </div>
                        {suggestions.length > 0 ? (
                            <ul className="suggestions-list">
                                {suggestions.map((suggestion, index) => (
                                    <li key={suggestion + index}>
                                        <button
                                            type="button"
                                            className="suggestion-button"
                                            onClick={() => handleReplaceWord(suggestion)}
                                        >
                                            {suggestion}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="no-suggestions">No suggestions available</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default App
