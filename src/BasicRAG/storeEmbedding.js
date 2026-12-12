import path from "node:path";
import "dotenv/config";
import { QdrantClient } from "@qdrant/js-client-rest";
import { chunkDocument, filepath } from "./index.js";
import { createEmbeddings, MODEL_NAME } from "./createEmbedding.js";

const COLLECTION_NAME = "basicragproject";
const EMBEDDING_SIZE = 384;

const client = new QdrantClient({
    url: process.env.QDRANT_HOST,
    apiKey: process.env.QDRANT_API_KEY,
});

async function ensureCollection() {
    const { collections } = await client.getCollections();
    const collectionExists = collections.some(
        (collection) => collection.name === COLLECTION_NAME,
    );

    if (!collectionExists) {
        await client.createCollection(COLLECTION_NAME, {
            vectors: {
                size: EMBEDDING_SIZE,
                distance: "Cosine",
            },
        });
        console.log(`Created Qdrant collection: ${COLLECTION_NAME}`);
        return;
    }

    const collection = await client.getCollection(COLLECTION_NAME);
    const vectorConfig = collection.config?.params?.vectors;
    const vectorSize = Array.isArray(vectorConfig)
        ? vectorConfig[0]?.size
        : vectorConfig?.size;

    if (vectorSize !== EMBEDDING_SIZE) {
        throw new Error(
            `Collection '${COLLECTION_NAME}' expects ${vectorSize} dimensions, ` +
                `but this model produces ${EMBEDDING_SIZE}.`,
        );
    }
}

async function storeEmbeddings() {
    const chunks = await chunkDocument(filepath, { print: false });
    const embeddings = await createEmbeddings(chunks);

    if (embeddings.length === 0) {
        console.log("No embeddings to store.");
        return;
    }

    await ensureCollection();

    const points = embeddings.map((item) => ({
        id: item.chunkNumber,
        vector: item.embedding,
        payload: {
            chunkNumber: item.chunkNumber,
            text: item.text,
            source: path.basename(filepath),
            embeddingModel: MODEL_NAME,
        },
    }));

    await client.upsert(COLLECTION_NAME, {
        wait: true,
        points,
    });

    console.log(`Stored ${points.length} embeddings in '${COLLECTION_NAME}'.`);
}

storeEmbeddings().catch((error) => {
    console.error("Unable to store embeddings:", error.message);
    process.exitCode = 1;
});

export { storeEmbeddings };
