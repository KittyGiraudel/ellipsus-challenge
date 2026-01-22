export function extractWords(text: string): Array<{ word: string; start: number; end: number }> {
    const words: Array<{ word: string; start: number; end: number }> = []
    const wordRegex = /\b[a-zA-Z]+\b/g
    let match: RegExpExecArray | null

    // biome-ignore lint/suspicious/noAssignInExpressions: fine this way
    while ((match = wordRegex.exec(text)) !== null) {
        words.push({
            word: match[0],
            start: match.index,
            end: match.index + match[0].length,
        })
    }

    return words
}
