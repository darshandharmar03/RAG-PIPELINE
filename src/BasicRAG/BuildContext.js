/**
 * Converts Qdrant search results into the context sent to the language model.
 * @param {Array<{ payload?: { text?: string, source?: string, filepath?: string, chunkNumber?: number } }>} chunks
 * @returns {string}
 */
export function buildContext(chunks) {
    if (!Array.isArray(chunks)) {
        throw new TypeError("chunks must be an array.");
    }

    return chunks
        .map((chunk, index) => {
            const payload = chunk?.payload ?? {};
            const source = payload.source ?? payload.filepath ?? "unknown source";
            const chunkNumber = payload.chunkNumber ?? index + 1;
            const text = payload.text?.trim() ?? "";

            return `Source: ${source}\nChunk: ${chunkNumber}\n${text}`;
        })
        .filter((context) => !context.endsWith("\n"))
        .join("\n\n");
}

// Keep the original export name available for existing imports.
export const BuildContext = buildContext;
