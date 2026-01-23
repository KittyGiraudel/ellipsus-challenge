import { expect, test } from "@playwright/test"

test.describe("Spellchecking", () => {
    test("should enable spellchecking, highlight mistakes, open suggestions, and replace word", async ({
        page,
    }) => {
        // Navigate to the app
        await page.goto("/")

        // Wait for the page to load
        await expect(page.locator("h1")).toContainText("Ellipsus Challenge")

        // Enable spellchecking by selecting English (US)
        const languageSelect = page.locator(".spell-check-select")
        await languageSelect.selectOption("en_US")

        // Wait for spellchecking to initialize (the select should not be disabled)
        await expect(languageSelect).not.toBeDisabled({ timeout: 10000 })

        // The default content has misspelled words like "helo" and "wrld"
        // Wait for misspelled words to be highlighted
        const misspelledWord = page.locator(".misspelled").first()
        await expect(misspelledWord).toBeVisible({ timeout: 5000 })

        // Get the text of the misspelled word before clicking
        const misspelledText = await misspelledWord.textContent()
        expect(misspelledText).toBeTruthy()

        // Click on the misspelled word
        await misspelledWord.click()

        // Wait for the suggestions dialog to open
        // The dialog container should be visible (not have aria-hidden="true")
        const dialogContainer = page.locator(".dialog-container:not([aria-hidden='true'])")
        await expect(dialogContainer).toBeVisible({ timeout: 2000 })

        // Verify the dialog shows suggestions for the word
        const dialogTitle = page.locator(".dialog-title")
        await expect(dialogTitle).toContainText("Suggestions for")

        // Check that suggestions are available
        const suggestionsList = page.locator(".suggestions-list")
        await expect(suggestionsList).toBeVisible()

        // Get the first suggestion button
        const firstSuggestion = suggestionsList.locator(".suggestion-button").first()
        await expect(firstSuggestion).toBeVisible()

        // Get the suggestion text
        const suggestionText = await firstSuggestion.textContent()
        expect(suggestionText).toBeTruthy()

        // Click the first suggestion to replace the word
        await firstSuggestion.click()

        // Wait for the dialog to close (container should have aria-hidden="true" or not be visible)
        await expect(dialogContainer).not.toBeVisible({ timeout: 2000 })

        // Verify the word was replaced in the editor
        // The editor content should contain the suggestion instead of the misspelled word
        const editorContent = page.locator(".ProseMirror")
        const content = await editorContent.textContent()
        expect(content).toContain(suggestionText || "")
    })

    test("should highlight misspelled words after typing", async ({ page }) => {
        await page.goto("/")

        // Enable spellchecking
        await page.locator(".spell-check-select").selectOption("en_US")
        await expect(page.locator(".spell-check-select")).not.toBeDisabled({ timeout: 10000 })

        // Focus the editor and clear it
        const editor = page.locator(".ProseMirror")
        await editor.click()
        await editor.press("Control+A")
        await editor.press("Backspace")

        // Type a misspelled word
        await editor.type("This is a tset of spellchecking", { delay: 50 })

        // Wait for the typed misspelled word to be highlighted
        const misspelledWord = page.getByRole("button", {
            name: /tset/i,
        })
        await expect(misspelledWord).toBeVisible({ timeout: 3000 })

        // Verify it contains the misspelled word
        const wordText = await misspelledWord.textContent()
        expect(wordText?.toLowerCase()).toContain("tset")
    })
})
