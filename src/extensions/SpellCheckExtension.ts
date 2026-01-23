import { Extension } from "@tiptap/core"
import { Plugin, PluginKey } from "@tiptap/pm/state"
import { Decoration, DecorationSet } from "@tiptap/pm/view"
import type { SpellChecker } from "../utils/spellChecker"

export type SpellCheckOptions = {
    spellChecker: SpellChecker | null
    enabled: boolean
}

type SpellCheckState = {
    enabled: boolean
    decorations: DecorationSet
}

export const SpellCheckExtension = Extension.create<SpellCheckOptions>({
    name: "spellCheck",

    addOptions() {
        return {
            spellChecker: null,
            enabled: false,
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
                        const forceRecalculate = Boolean(tr.getMeta("spellCheck"))

                        if (!enabled || !spellChecker || !spellChecker.isInitialized()) {
                            return { enabled, decorations: DecorationSet.empty }
                        }

                        // Only recalculate if content changed, enabled state changed,
                        // or we explicitly requested a refresh via transaction meta
                        const contentChanged =
                            tr.docChanged || value.enabled !== enabled || forceRecalculate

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
                                const key = `${word}-${from}-${to}`

                                decorations.push(
                                    Decoration.inline(from, to, {
                                        class: "misspelled",
                                        // Metadata to handle the word inspect and dialog
                                        id: key,
                                        "data-word": word,
                                        "data-from": from.toString(),
                                        "data-to": to.toString(),
                                        // Unfortunately, ProseMirror does not allow customizing
                                        // what kind of element gets rendered, and since we need it
                                        // to be accessible and usable with a keyboard, we add the
                                        // necessary attributes.
                                        role: "button",
                                        tabindex: "0",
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
                },
            }),
        ]
    },
})
