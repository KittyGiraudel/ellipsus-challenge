import type { useA11yDialog } from "react-a11y-dialog"
import ReactDOM from "react-dom"

type Attributes = ReturnType<typeof useA11yDialog>[1]

export const Dialog = ({
    title,
    attr,
    children,
}: {
    title: React.ReactNode
    attr: Attributes
    children: React.ReactNode
}) => {
    const dialog = ReactDOM.createPortal(
        <div {...attr.container} className="dialog-container">
            <div {...attr.overlay} className="dialog-overlay" />

            <div {...attr.dialog} className="dialog-content">
                <div className="dialog-header">
                    <p {...attr.title} className="dialog-title">
                        {title}
                    </p>
                    <button {...attr.closeButton} className="dialog-close" aria-label="Close">
                        &times;
                    </button>
                </div>
                {children}
            </div>
        </div>,
        document.body,
    )

    return <>{dialog}</>
}
