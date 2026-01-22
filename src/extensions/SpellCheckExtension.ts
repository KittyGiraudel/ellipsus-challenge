import { Extension } from "@tiptap/core"
import { Plugin, PluginKey } from "@tiptap/pm/state"
import { Decoration, DecorationSet } from "@tiptap/pm/view"
import type { SpellChecker } from "../utils/spellChecker"

export interface SpellCheckOptions {
    spellChecker: SpellChecker | null
    enabled: boolean
    onWordClick?: (word: string, from: number, to: number) => void
}

interface SpellCheckState {
    enabled: boolean
    decorations: DecorationSet
}

export const SpellCheckExtension = Extension.create<SpellCheckOptions>({
    name: "spellCheck",

    addOptions() {
        return {
            spellChecker: null,
            enabled: false,
            onWordClick: undefined,
        }
    },

    addProseMirrorPlugins() {
        const extension = this
        const { spellChecker } = this.options

        return [
            new Plugin<SpellCheckState>({
                key: new PluginKey("spellCheck"),
                state: {
                    init(): SpellCheckState {
                        return {
                            enabled: extension.options.enabled,
                            decorations: DecorationSet.empty,
                        }
                    },
                    apply(tr, value): SpellCheckState {
                        // Update enabled state from extension options
                        const enabled = extension.options.enabled

                        if (!enabled || !spellChecker || !spellChecker.isInitialized()) {
                            return { enabled, decorations: DecorationSet.empty }
                        }

                        // Only recalculate if content changed or enabled state changed
                        const contentChanged = tr.docChanged || value.enabled !== enabled
                        if (!contentChanged && value.decorations.find().length > 0) {
                            return { ...value, enabled }
                        }

                        const decorations: Decoration[] = []
                        const doc = tr.doc

                        // Process each text node
                        doc.descendants((node, pos) => {
                            if (!node.isText) return

                            const text = node.text || ""
                            const words = spellChecker.extractWords(text)

                            words.forEach(({ word, start, end }) => {
                                if (spellChecker.check(word)) return
                                const from = pos + start
                                const to = pos + end
                                decorations.push(
                                    Decoration.inline(from, to, {
                                        class: "misspelled",
                                        role: "button",
                                        tabindex: "0",
                                        "data-word": word,
                                        "data-from": from.toString(),
                                        "data-to": to.toString(),
                                        "aria-label": `View suggestions for misspelled word “${word}”`,
                                    }),
                                )
                            })
                        })

                        return {
                            enabled,
                            decorations: DecorationSet.create(doc, decorations),
                        }
                    },
                },
                props: {
                    decorations(state) {
                        return this.getState(state)?.decorations || DecorationSet.empty
                    },
                    handleClick(view, pos) {
                        // Get the callback dynamically from extension options
                        const onWordClick = extension.options.onWordClick

                        if (!onWordClick || !spellChecker || !spellChecker.isInitialized()) {
                            return false
                        }

                        const { state } = view
                        const decorations = this.getState(state)?.decorations

                        if (!decorations) {
                            return false
                        }

                        // Find decorations at this position
                        const found = decorations.find(pos, pos)
                        if (found.length === 0) {
                            return false
                        }

                        // Get the word at this position
                        const $pos = state.doc.resolve(pos)
                        const node = $pos.node()
                        if (!node.isText) {
                            return false
                        }

                        const text = node.text || ""
                        const words = spellChecker.extractWords(text)

                        // Find which word was clicked
                        const nodeStart = $pos.start()
                        const relativePos = pos - nodeStart

                        for (const { word, start, end } of words) {
                            // Check if click is within this word's boundaries
                            if (relativePos >= start && relativePos < end) {
                                // Double-check it's misspelled
                                if (!spellChecker.check(word)) {
                                    const from = nodeStart + start
                                    const to = nodeStart + end
                                    onWordClick(word, from, to)
                                    return true
                                }
                            }
                        }

                        return false
                    },
                    handleDOMEvents: {
                        keydown(_view, event) {
                            // Handle keyboard activation (Enter and Space)
                            if (event.key !== "Enter" && event.key !== " ") {
                                return false
                            }

                            const target = event.target as HTMLElement
                            const misspelledElement = target.closest(
                                ".misspelled",
                            ) as HTMLElement | null

                            if (!misspelledElement) {
                                return false
                            }

                            // Get the callback dynamically from extension options
                            const onWordClick = extension.options.onWordClick

                            if (!onWordClick || !spellChecker || !spellChecker.isInitialized()) {
                                return false
                            }

                            // Get word and position from data attributes
                            const word = misspelledElement.dataset.word
                            const fromStr = misspelledElement.dataset.from
                            const toStr = misspelledElement.dataset.to

                            if (!word || !fromStr || !toStr) {
                                return false
                            }

                            const from = parseInt(fromStr, 10)
                            const to = parseInt(toStr, 10)

                            if (Number.isNaN(from) || Number.isNaN(to)) {
                                return false
                            }

                            // Prevent default behavior (scrolling for Space)
                            event.preventDefault()
                            event.stopPropagation()

                            // Trigger the click handler
                            onWordClick(word, from, to)
                            return true
                        },
                    },
                },
            }),
        ]
    },
})
