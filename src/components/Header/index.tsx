import { LanguagePicker, type LanguagePickerProps } from "../LanguagePicker"
import "./styles.css"

export type HeaderProps = LanguagePickerProps & {
    title: string
}

export const Header = ({ title, ...props }: HeaderProps) => (
    <header className="header">
        <h1>{title}</h1>
        <div className="controls">
            <LanguagePicker {...props} />
        </div>
    </header>
)
