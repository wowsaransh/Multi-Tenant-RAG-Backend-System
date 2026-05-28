import prisma from "../lib/prisma";
import { generateEmbedding } from "./openai.service";

export const searchDocuments = async (
  tenantId: string,
  query: string
) => {
  // Generate query embedding
  const embedding = await generateEmbedding(query);

  // Vector similarity search
  const results = await prisma.$queryRawUnsafe(`
    SELECT
      "chunkText",
      embedding <=> '[${embedding.join(",")}]' AS distance
    FROM "DocumentChunk"
    WHERE "tenantId" = '${tenantId}'
    ORDER BY distance ASC
    LIMIT 5;
  `);

  return results;
};
