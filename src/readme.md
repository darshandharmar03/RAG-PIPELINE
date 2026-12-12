## Basic RAG Project 
1. Create our Knowledge base (one pdf file )
2. Document Loading 
3. Chunking 
4. Create Embeddings 
5. Store the Embedding into Vector DB 
6. Create a query 
7. create embedding
8. Reetrive relevant chunks from vector DB 
9. Pass the chunks and query into LLM 
10. Generate the final response for our query 




setup the Qdrant account 
create a cluster 
setup the project - empy repo 
npm init 
create .env file and paste the QDRANT_API_KEY and Host here
git init and add a gitignore file 
npm install @qdrant/js-client-rest
connect to qdrant cloud 
npm i -D @types/node 
add node type in tsconfig 
creating a collection which is named items 
building points array out of data 
upsert points to the collection 
npm  i dotenv and add import "dotenv/config" into indexing.js 
run the serrch.ts file so you get the desired results 
