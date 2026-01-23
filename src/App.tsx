import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { useCallback, useEffect, useMemo, useState } from "react"

import { SpellCheckExtension } from "./extensions/SpellCheckExtension"
import { SpellChecker } from "./utils/spellChecker"

import "./App.css"
import { useA11yDialog } from "react-a11y-dialog"
import { Suggestions } from "./Suggestions"

interface SelectedWord {
    word: string
    from: number
    to: number
    id: string
}

type LoadingState = {
    status: "loading"
    selectedWord: null
    suggestions: []
    isSpellCheckEnabled: false
}

type ReadyState = {
    status: "ready"
    selectedWord: SelectedWord | null
    suggestions: string[]
    isSpellCheckEnabled: boolean
}

type ErrorState = {
    status: "error"
    selectedWord: null
    suggestions: []
    isSpellCheckEnabled: false
    error: Error
}

const DEFAULT_EDITOR_CONTENT =
    "<p>Hello, this is a test. Try typing some misspelled words like “helo” or “wrld”.</p>"

const App = () => {
    const [state, setState] = useState<LoadingState | ReadyState | ErrorState>({
        status: "loading",
        selectedWord: null,
        suggestions: [],
        isSpellCheckEnabled: false,
    })
    const [spellChecker] = useState(() => new SpellChecker())
    const [dialog, dialogAttr] = useA11yDialog({ id: "suggestions" })

    const editor = useEditor({
        extensions: [
            StarterKit,
            SpellCheckExtension.configure({ spellChecker, enabled: state.isSpellCheckEnabled }),
        ],
        content: DEFAULT_EDITOR_CONTENT,
    })
    const extension = useMemo(
        () => editor?.extensionManager.extensions.find((ext) => ext.name === "spellCheck"),
        [editor],
    )

    const isEnabled = useMemo(() => {
        return editor && state.isSpellCheckEnabled && spellChecker.isInitialized()
    }, [state.isSpellCheckEnabled, editor, spellChecker.isInitialized])

    const openDialog = useCallback(() => {
        if (dialog) dialog.show()
        else console.warn("Dialog instance not found for `openDialog`.")
    }, [dialog])

    const hideDialog = useCallback(() => {
        if (dialog) dialog.hide()
        else console.warn("Dialog instance not found for `hideDialog`.")
    }, [dialog])

    useEffect(() => {
        setState({
            status: "loading",
            selectedWord: null,
            suggestions: [],
            isSpellCheckEnabled: false,
        })

        spellChecker
            .initialize()
            .then(() => setState((state) => ({ ...state, status: "ready" })))
            .catch((err) => {
                console.error("Failed to initialize spell checker:", err)
                setState({
                    status: "error",
                    selectedWord: null,
                    suggestions: [],
                    isSpellCheckEnabled: false,
                    error: err as Error,
                })
            })
    }, [spellChecker])

    // Helper function to handle misspelled word activation
    const inspectWord = useCallback(
        (element: HTMLElement, event?: MouseEvent | KeyboardEvent) => {
            // Get the word and position from data attributes
            const word = element.dataset.word
            const fromStr = element.dataset.from
            const toStr = element.dataset.to
            const key = element.id
            if (!word || !fromStr || !toStr) return

            const from = parseInt(fromStr, 10)
            const to = parseInt(toStr, 10)
            if (Number.isNaN(from) || Number.isNaN(to)) return

            setState((state) => ({
                status: "ready",
                selectedWord: { word, from, to, id: key },
                suggestions: spellChecker.suggest(word),
                isSpellCheckEnabled: state.isSpellCheckEnabled,
            }))

            openDialog()

            if (event) {
                event.preventDefault()
                event.stopPropagation()
            }
        },
        [openDialog, spellChecker],
    )

    const resetInspection = useCallback(() => {
        setState((state) => ({
            status: "ready",
            selectedWord: null,
            suggestions: [],
            isSpellCheckEnabled: state.isSpellCheckEnabled,
        }))
        document.querySelector(".misspelled")?.removeAttribute("aria-expanded")
    }, [])

    // Delegated click and keyboard handlers for .misspelled elements
    useEffect(() => {
        if (!isEnabled) return

        const handleClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement
            const element = target.closest(".misspelled") as HTMLElement | null
            if (!element) return

            inspectWord(element, event)
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Enter" && event.key !== " ") return

            const target = event.target as HTMLElement
            const element = target.closest(".misspelled") as HTMLElement | null
            if (!element) return

            inspectWord(element, event)
        }

        const editorElement = editor?.view.dom as HTMLElement
        editorElement.addEventListener("click", handleClick, true)
        editorElement.addEventListener("keydown", handleKeyDown, true)

        return () => {
            editorElement.removeEventListener("click", handleClick, true)
            editorElement.removeEventListener("keydown", handleKeyDown, true)
        }
    }, [isEnabled, editor, inspectWord])

    const updateExtension = useCallback(
        (newIsSpellCheckEnabled: boolean) => {
            if (extension) extension.options.enabled = newIsSpellCheckEnabled
            if (!editor) return
            const { tr } = editor.state
            tr.setMeta("spellCheck", true)
            editor.view.dispatch(tr)
        },
        [editor, extension],
    )

    const handleToggleSpellCheck = useCallback(() => {
        const newIsSpellCheckEnabled = !state.isSpellCheckEnabled

        // Clear selection when disabling
        if (!newIsSpellCheckEnabled) hideDialog()

        // Update extension options and force update
        updateExtension(newIsSpellCheckEnabled)

        // Update state
        setState((state) => ({
            ...state,
            status: "ready",
            isSpellCheckEnabled: newIsSpellCheckEnabled,
        }))
    }, [hideDialog, state.isSpellCheckEnabled, updateExtension])

    const replaceWord = useCallback(
        (selectedWord: SelectedWord, replacement: string) => {
            if (!editor) return
            const { from, to } = selectedWord
            editor.chain().focus().setTextSelection({ from, to }).insertContent(replacement).run()
        },
        [editor],
    )

    const applySuggestion = useCallback(
        (replacement: string) => {
            if (state.selectedWord) replaceWord(state.selectedWord, replacement)
            hideDialog()
        },
        [state.selectedWord, replaceWord, hideDialog],
    )

    useEffect(() => {
        dialog?.on("hide", resetInspection)
    }, [dialog, resetInspection])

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
                    disabled={state.status !== "ready"}
                    style={{
                        background: isEnabled ? "#4caf50" : "#f44336",
                        marginLeft: "0.5rem",
                    }}
                >
                    {isEnabled ? "Disable" : "Enable"} Highlighting
                </button>
            </div>
            <div className="main-content">
                <div className="editor-container">
                    {state.selectedWord && (
                        // Unfortunately a bit of a ugly hack, as we cannot seem to be passing a
                        // specific attribute to the inspected misspelled element, since it gets
                        // re-rendered by the editor and loses whatever attribute we temporarily
                        // set on it. The workaround is to render custom styles for its ID speci-
                        // fically.
                        <style>{`#${state.selectedWord.id} { outline-width: 100em; z-index: 1; }`}</style>
                    )}
                    <EditorContent editor={editor} />
                </div>

                <Suggestions
                    dialogAttr={dialogAttr}
                    word={state.selectedWord?.word ?? ""}
                    suggestions={state.suggestions}
                    applySuggestion={applySuggestion}
                />
            </div>
        </div>
    )
}

export default App
