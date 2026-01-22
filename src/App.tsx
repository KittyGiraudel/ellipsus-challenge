import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { useEffect, useState } from "react"

import { SpellCheckExtension } from "./extensions/SpellCheckExtension"
import { SpellChecker } from "./utils/spellChecker"

import "./App.css"

function App() {
    const [spellChecker] = useState(() => new SpellChecker())
    const [isSpellCheckEnabled, setIsSpellCheckEnabled] = useState(false)
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")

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

    const handleToggleSpellCheck = () => {
        const newState = !isSpellCheckEnabled
        setIsSpellCheckEnabled(newState)

        // Update extension options and force update
        if (editor) {
            const spellCheckExt = editor.extensionManager.extensions.find(
                (ext) => ext.name === "spellCheck",
            )
            if (spellCheckExt) {
                spellCheckExt.options.enabled = newState
            }

            const { tr } = editor.state
            tr.setMeta("spellCheck", true)
            editor.view.dispatch(tr)
        }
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
            <div className="editor-container">
                <EditorContent editor={editor} />
            </div>
        </div>
    )
}

export default App
