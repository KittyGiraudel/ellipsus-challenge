import React from "react"
import ReactDOM from "react-dom/client"
import App from "./components/App.tsx"
import "./styles/base.css"

// biome-ignore lint/style/noNonNullAssertion: hard-coded in the HTML
const root = document.getElementById("root")!

ReactDOM.createRoot(root).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
)
