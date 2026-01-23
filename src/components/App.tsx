import { useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { useCallback, useEffect, useMemo, useState } from "react"
import { useA11yDialog } from "react-a11y-dialog"
import { Toaster, toast } from "sonner"
import { SpellCheckExtension } from "../extensions/SpellCheckExtension"
import { type LanguageCode, SpellChecker } from "../utils/spellChecker"
import { Editor } from "./Editor"
import { Header } from "./Header"
import { Suggestions } from "./Suggestions"

export type SelectedWord = {
    word: string
    from: number
    to: number
    id: string
}

type LoadingState = {
    status: "loading"
    selectedWord: null
    suggestions: []
    language: "none"
}

type ReadyState = {
    status: "ready"
    selectedWord: SelectedWord | null
    suggestions: string[]
    language: LanguageCode | "none"
}

type ErrorState = {
    status: "error"
    selectedWord: null
    suggestions: []
    language: "none"
    error: Error
}

const DEFAULT_EDITOR_CONTENT =
    "<p>Hello, this is a test. Try typing some misspelled words like “helo” or “wrld”.</p>"

const INITIAL_STATE: ReadyState = {
    status: "ready",
    selectedWord: null,
    suggestions: [],
    language: "none",
}

const App = () => {
    const [state, setState] = useState<LoadingState | ReadyState | ErrorState>(INITIAL_STATE)
    const [spellChecker] = useState(() => new SpellChecker())
    const [dialog, dialogAttr] = useA11yDialog({ id: "suggestions" })

    const editor = useEditor({
        extensions: [StarterKit, SpellCheckExtension.configure({ spellChecker, enabled: false })],
        content: DEFAULT_EDITOR_CONTENT,
    })
    const extension = useMemo(
        () => editor?.extensionManager.extensions.find((ext) => ext.name === "spellCheck"),
        [editor],
    )
    const isEnabled = useMemo(() => {
        return Boolean(editor) && spellChecker.isInitialized() && state.language !== "none"
    }, [editor, spellChecker, state.language])

    const openDialog = useCallback(() => {
        if (dialog) dialog.show()
        else console.warn("Dialog instance not found for `openDialog`.")
    }, [dialog])

    const hideDialog = useCallback(() => {
        if (dialog) dialog.hide()
        else console.warn("Dialog instance not found for `hideDialog`.")
    }, [dialog])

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
                language: state.language,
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
            language: state.language,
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
        (enabled: boolean) => {
            if (extension) extension.options.enabled = enabled
            if (!editor) return
            const { tr } = editor.state
            tr.setMeta("spellCheck", true)
            editor.view.dispatch(tr)
        },
        [editor, extension],
    )

    const handleLanguageChange = useCallback(
        async (event: React.ChangeEvent<HTMLSelectElement>) => {
            const value = event.target.value as LanguageCode | "none"

            if (value === "none") {
                hideDialog()
                updateExtension(false)
                return setState((state) => ({
                    ...state,
                    status: "ready",
                    language: "none",
                    selectedWord: null,
                    suggestions: [],
                }))
            }

            setState({
                status: "loading",
                selectedWord: null,
                suggestions: [],
                language: "none",
            })

            try {
                await spellChecker.setLanguage(value)
                setState((state) => ({ ...state, status: "ready", language: value }))
                updateExtension(true)
            } catch (err) {
                console.error("Failed to change spell check language:", err)
                setState({
                    status: "error",
                    selectedWord: null,
                    suggestions: [],
                    language: "none",
                    error: err as Error,
                })
                updateExtension(false)
            }
        },
        [hideDialog, spellChecker, updateExtension],
    )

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
            if (state.selectedWord) {
                replaceWord(state.selectedWord, replacement)

                const undo = editor ? () => editor.commands.undo() : undefined
                toast.success(`“${state.selectedWord.word}” was replaced with “${replacement}”.`, {
                    action: undo ? { label: "Undo", onClick: undo } : undefined,
                })
            }
            hideDialog()
        },
        [state.selectedWord, replaceWord, hideDialog, editor],
    )

    useEffect(() => {
        dialog?.on("hide", resetInspection)
    }, [dialog, resetInspection])

    if (!editor) {
        return null
    }

    return (
        <>
            <Toaster position="bottom-left" richColors />

            <Header
                title="Ellipsus Challenge"
                value={state.language}
                onChange={handleLanguageChange}
                disabled={state.status === "loading"}
            />

            <Editor selectedWord={state.selectedWord} editor={editor} />

            <Suggestions
                dialogAttr={dialogAttr}
                word={state.selectedWord?.word ?? ""}
                suggestions={state.suggestions}
                applySuggestion={applySuggestion}
            />
        </>
    )
}

export default App
