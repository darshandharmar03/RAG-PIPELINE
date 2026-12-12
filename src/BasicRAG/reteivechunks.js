import "dotenv/config";
import { QdrantClient } from "@qdrant/js-client-rest";

const COLLECTION_NAME = "basicragproject";

if (!process.env.QDRANT_HOST) {
    throw new Error("QDRANT_HOST is not set in the environment.");
}

const client = new QdrantClient({
    url: process.env.QDRANT_HOST,
    apiKey: process.env.QDRANT_API_KEY,
});

/**
 * Finds the chunks most similar to an already-created query embedding.
 * @param {number[]} queryEmbedding A normalized 384-dimensional embedding.
 * @param {{ limit?: number, scoreThreshold?: number }} options
 * @returns {Promise<Array>}
 */
export async function retrieveChunks(
    queryEmbedding,
    { limit = 3, scoreThreshold = 0.5 } = {},
) {
    if (!Array.isArray(queryEmbedding) || queryEmbedding.length === 0) {
        throw new TypeError("queryEmbedding must be a non-empty number array.");
    }

    const results = await client.query(COLLECTION_NAME, {
        query: queryEmbedding,
        with_payload: true,
        limit,
        score_threshold: scoreThreshold,
    });

    return results.points;
}
