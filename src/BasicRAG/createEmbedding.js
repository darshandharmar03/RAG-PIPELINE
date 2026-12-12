import path from "node:path";
import { fileURLToPath } from "node:url";
import { pipeline } from "@huggingface/transformers";
import { chunkDocument, filepath } from "./index.js";

const MODEL_NAME = "Xenova/all-MiniLM-L6-v2";

/**
 * Creates one local 384-dimensional float embedding for each non-empty text chunk.
 * @param {Array<{ chunkNumber: number, text: string }>} chunks
 * @returns {Promise<Array<{ chunkNumber: number, text: string, embedding: number[] }>>}
 */
async function createEmbeddings(chunks) {
    const chunksWithText = chunks.filter((chunk) => chunk.text.length > 0);

    if (chunksWithText.length === 0) {
        return [];
    }

    const extractor = await pipeline("feature-extraction", MODEL_NAME, {
        dtype: "fp32",
    });
    const output = await extractor(
        chunksWithText.map((chunk) => chunk.text),
        { pooling: "mean", normalize: true },
    );
    const vectors = output.tolist();

    return chunksWithText.map((chunk, index) => ({
        chunkNumber: chunk.chunkNumber,
        text: chunk.text,
        embedding: vectors[index],
    }));
}

async function main() {
    const chunks = await chunkDocument(filepath, { print: false });
    const embeddings = await createEmbeddings(chunks);

    console.log(`Created ${embeddings.length} embeddings.`);
    console.log(`Each embedding has ${embeddings[0]?.embedding.length ?? 0} dimensions.`);

    for (const item of embeddings) {
        console.log(`\n--- Chunk ${item.chunkNumber} embedding ---`);
        console.log(`Dimensions: ${item.embedding.length}`);
        console.log(item.embedding);
    }

    return embeddings;
}

const isMainModule =
    process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
    main().catch((error) => {
        console.error("Unable to create embeddings:", error.message);
        process.exitCode = 1;
    });
}

export { createEmbeddings, MODEL_NAME };
