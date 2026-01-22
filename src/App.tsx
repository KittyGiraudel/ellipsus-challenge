import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { useCallback, useEffect, useState } from "react"

import { SpellCheckExtension } from "./extensions/SpellCheckExtension"
import { SpellChecker } from "./utils/spellChecker"

import "./App.css"
import { useA11yDialog } from "react-a11y-dialog"
import { Suggestions } from "./Suggestions"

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

    const [instance, attr] = useA11yDialog({ id: "suggestions" })

    const editor = useEditor({
        extensions: [
            StarterKit,
            SpellCheckExtension.configure({
                spellChecker,
                enabled: isSpellCheckEnabled,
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

    // Helper function to handle misspelled word activation
    const activateMisspelledWord = useCallback(
        (misspelledElement: HTMLElement, event?: MouseEvent | KeyboardEvent) => {
            // Get the word and position from data attributes
            const word = misspelledElement.dataset.word
            const fromStr = misspelledElement.dataset.from
            const toStr = misspelledElement.dataset.to
            if (!word || !fromStr || !toStr) return

            const from = parseInt(fromStr, 10)
            const to = parseInt(toStr, 10)
            if (Number.isNaN(from) || Number.isNaN(to)) return

            const wordSuggestions = spellChecker.suggest(word)
            setSelectedWord({ word, from, to })
            setSuggestions(wordSuggestions)
            instance?.show()

            if (event) {
                event.preventDefault()
                event.stopPropagation()
            }
        },
        [instance, spellChecker],
    )

    // Delegated click and keyboard handlers for .misspelled elements
    useEffect(() => {
        if (!editor || !isSpellCheckEnabled || !spellChecker.isInitialized()) return

        const handleClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement

            // Find the .misspelled element (could be the target or a parent)
            const misspelledElement = target.closest(".misspelled") as HTMLElement | null
            if (!misspelledElement) return

            activateMisspelledWord(misspelledElement, event)
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            // Handle keyboard activation (Enter and Space)
            if (event.key !== "Enter" && event.key !== " ") {
                return
            }

            const target = event.target as HTMLElement
            const misspelledElement = target.closest(".misspelled") as HTMLElement | null

            if (!misspelledElement) {
                return
            }

            activateMisspelledWord(misspelledElement, event)
        }

        const editorElement = editor.view.dom
        editorElement.addEventListener("click", handleClick, true)
        editorElement.addEventListener("keydown", handleKeyDown, true)

        return () => {
            editorElement.removeEventListener("click", handleClick, true)
            editorElement.removeEventListener("keydown", handleKeyDown, true)
        }
    }, [editor, isSpellCheckEnabled, spellChecker, activateMisspelledWord])

    const handleToggleSpellCheck = () => {
        const newState = !isSpellCheckEnabled
        setIsSpellCheckEnabled(newState)

        // Clear selection when disabling
        if (!newState) {
            instance?.hide()
        }

        // Update extension options and force update
        if (editor) {
            const spellCheckExt = editor.extensionManager.extensions.find(
                (ext) => ext.name === "spellCheck",
            )
            if (spellCheckExt) spellCheckExt.options.enabled = newState

            const { tr } = editor.state
            tr.setMeta("spellCheck", true)
            editor.view.dispatch(tr)
        }
    }

    const handleReplaceWord = (replacement: string) => {
        if (!editor || !selectedWord) return

        const { from, to } = selectedWord
        editor.chain().focus().setTextSelection({ from, to }).insertContent(replacement).run()
        instance?.hide()
    }

    useEffect(() => {
        if (instance) {
            instance.on("hide", () => {
                setSelectedWord(null)
                setSuggestions([])
            })
        }
    }, [instance])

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

                <Suggestions
                    attr={attr}
                    word={selectedWord?.word ?? ""}
                    suggestions={suggestions}
                    handleReplaceWord={handleReplaceWord}
                />
            </div>
        </div>
    )
}

export default App
