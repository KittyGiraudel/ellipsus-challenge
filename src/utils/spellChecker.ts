import Typo from "typo-js"
import { extractWords } from "./extractWords"

export type LanguageCode = "en_US" | "es_ES" | "fr_FR"

export class SpellChecker {
    private checker: Typo | null = null
    private initialized = false
    private language: LanguageCode | null = null

    async initialize(language: LanguageCode): Promise<void> {
        this.language = language
        this.initialized = false

        return new Promise((resolve, reject) => {
            try {
                // typo-js needs dictionary files to be accessible
                // We've copied them to public/dictionaries/<LANGUAGE_CODE>/
                // Use async loading with the correct path
                let loadTimeout: NodeJS.Timeout

                this.checker = new Typo(language, null, null, {
                    dictionaryPath: "/dictionaries",
                    asyncLoad: true,
                    loadedCallback: (typo) => {
                        clearTimeout(loadTimeout)

                        // @ts-expect-error (poorly typed)
                        const dictionaryTable = typo.dictionaryTable

                        // Verify the dictionary is actually loaded
                        if (
                            !typo ||
                            !dictionaryTable ||
                            Object.keys(dictionaryTable).length === 0
                        ) {
                            console.error("Dictionary loaded but appears to be empty")
                            reject(new Error("Dictionary appears to be empty"))
                            return
                        }

                        console.log(
                            `Dictionary (${language}) loaded successfully. Word count:`,
                            Object.keys(dictionaryTable).length,
                        )

                        this.checker = typo
                        this.initialized = true
                        resolve()
                    },
                })

                // Set a timeout in case the dictionary doesn't load
                loadTimeout = setTimeout(() => {
                    reject(new Error("Dictionary loading timeout - files may not be accessible"))
                }, 10000)
            } catch (err) {
                console.error("Error initializing spell checker:", err)
                reject(new Error(`Failed to load dictionary: ${err}`))
            }
        })
    }

    isInitialized(): boolean {
        return this.initialized
    }

    getLanguage(): LanguageCode | null {
        return this.language
    }

    async setLanguage(language: LanguageCode): Promise<void> {
        if (this.language === language && this.initialized) {
            return
        }

        await this.initialize(language)
    }

    check(word: string): boolean {
        if (!this.checker) {
            console.log("Attempting to spell check but checker is not initialized")
            return true // If not initialized, assume all words are correct
        }
        try {
            const result = this.checker.check(word)
            return result
        } catch (err) {
            console.error(`Error checking word "${word}":`, err)
            return true // On error, assume word is correct to avoid false positives
        }
    }

    suggest(word: string): string[] {
        if (!this.checker) {
            return []
        }
        return this.checker.suggest(word)
    }

    // Extract words from text, preserving their positions
    extractWords(text: string): Array<{ word: string; start: number; end: number }> {
        return extractWords(text)
    }
}
