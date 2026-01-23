import type { useA11yDialog } from "react-a11y-dialog"
import { Dialog } from "./Dialog"

type Attributes = ReturnType<typeof useA11yDialog>[1]

export const Suggestions = ({
    word,
    attr,
    suggestions,
    handleReplaceWord,
}: {
    word: string
    attr: Attributes
    suggestions: string[]
    handleReplaceWord: (suggestion: string) => void
}) => {
    return (
        <Dialog title={<>Suggestions for “{word}”</>} attr={attr}>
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
        </Dialog>
    )
}
