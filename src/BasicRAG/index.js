import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const filepath = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../Docs/operating-system.txt",
);

async function chunkDocument(filePath, { print = true } = {}) {
    const documentText = await readFile(filePath, "utf8");
    const chunks = documentText
        .split(/\r?\n\s*\r?\n/)
        .map((text) => text.trim())
        .filter(Boolean)
        .map((text, index) => ({
            chunkNumber: index + 1,
            text,
        }));

    if (print) {
        for (const chunk of chunks) {
            process.stdout.write(`\n--- Chunk ${chunk.chunkNumber} ---\n`);
            process.stdout.write(`${chunk.text}\n`);
        }
    }

    return chunks;
}

const isMainModule =
    process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
    chunkDocument(filepath).catch((error) => {
        console.error("Unable to chunk text file:", error.message);
        process.exitCode = 1;
    });
}

export { chunkDocument, filepath };
