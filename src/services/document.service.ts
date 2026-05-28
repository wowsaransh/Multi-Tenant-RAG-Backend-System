import fs from "fs";
import pdfParse from "pdf-parse";

import prisma from "../lib/prisma";
import { chunkText } from "../utils/chunkText";
import { generateEmbedding } from "./openai.service";

export const processDocument = async (
  tenantId: string,
  filePath: string,
  filename: string
) => {
  const dataBuffer = fs.readFileSync(filePath);

  const pdfData = await pdfParse(dataBuffer);

  const extractedText = pdfData.text;

  // Save document
  const document = await prisma.document.create({
    data: {
      tenantId,
      filename,
      content: extractedText,
    },
  });

  // Chunk text
  const chunks = chunkText(extractedText);

  // Save chunks + embeddings
  for (const chunk of chunks) {
    const embedding = await generateEmbedding(chunk);

    const createdChunk = await prisma.documentChunk.create({
      data: {
        tenantId,
        documentId: document.id,
        chunkText: chunk,
      },
    });

    await prisma.$executeRawUnsafe(`
      UPDATE "DocumentChunk"
      SET embedding = '[${embedding.join(",")}]'
      WHERE id = '${createdChunk.id}'
    `);
  }

  return {
    document,
    totalChunks: chunks.length,
  };
};
