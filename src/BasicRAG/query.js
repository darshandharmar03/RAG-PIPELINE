import { createEmbeddings } from "./createEmbedding.js";
import { retrieveChunks } from "./reteivechunks.js";
import { buildContext } from "./BuildContext.js";
import { generateResponseFromLLM } from "./generateResponsefromLLM.js";


const query = "What is Kafka ?";

const [queryEmbedding] = await createEmbeddings([
    { chunkNumber: 0, text: query },
]);
const relevantChunks = await retrieveChunks(queryEmbedding.embedding);
const context = buildContext(relevantChunks);
const answer = await generateResponseFromLLM(query, context);

console.log(`Question: ${query}`);
console.log(`\nAnswer:\n${answer}`);
