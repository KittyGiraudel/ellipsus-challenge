import { EditorContent, type Editor as TiptapEditor } from "@tiptap/react"
import type { SelectedWord } from "../App"
import "./styles.css"

export type EditorProps = {
    selectedWord: SelectedWord | null
    editor: TiptapEditor
}

export const Editor = ({ selectedWord, editor }: EditorProps) => (
    <div className="editor-container">
        {selectedWord && (
            // Unfortunately a bit of a ugly hack, as we cannot seem to be passing a
            // specific attribute to the inspected misspelled element, since it gets
            // re-rendered by the editor and loses whatever attribute we temporarily
            // set on it. The workaround is to render custom styles for its ID speci-
            // fically.
            <style>{`#${selectedWord.id} { outline-width: 100em; z-index: 1; }`}</style>
        )}
        <EditorContent editor={editor} />
    </div>
)
