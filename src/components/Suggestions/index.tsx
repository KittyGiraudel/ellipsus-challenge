import { type Attributes, Dialog } from "../Dialog"
import "./styles.css"

export type SuggestionsProps = {
    word: string
    dialogAttr: Attributes
    suggestions: string[]
    applySuggestion: (suggestion: string) => void
}

export const Suggestions = ({
    word,
    dialogAttr,
    suggestions,
    applySuggestion,
}: SuggestionsProps) => (
    <Dialog title={<>Suggestions for “{word}”</>} attr={dialogAttr}>
        {suggestions.length > 0 ? (
            <ul className="suggestions-list">
                {suggestions.map((suggestion, index) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: fine
                    <li key={suggestion + index}>
                        <button
                            type="button"
                            className="suggestion-button"
                            onClick={() => applySuggestion(suggestion)}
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
