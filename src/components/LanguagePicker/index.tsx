import type { ComponentProps } from "react"
import "./styles.css"

export type LanguagePickerProps = {
    value: string
    onChange: ComponentProps<"select">["onChange"]
    disabled: boolean
}

export const LanguagePicker = ({ value, onChange, disabled }: LanguagePickerProps) => (
    <label className="spell-check-label">
        Spellcheck:
        <select
            className="spell-check-select"
            value={value}
            onChange={onChange}
            disabled={disabled}
        >
            <option value="none">None</option>
            <option value="en_US">English</option>
            <option value="es_ES">Spanish</option>
            <option value="fr_FR">French</option>
        </select>
    </label>
)
