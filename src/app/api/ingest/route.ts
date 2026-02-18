import { NextRequest, NextResponse } from "next/server";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { OpenAIEmbeddings } from "@langchain/openai";
import { SupabaseVectorStore } from "@langchain/community/vectorstores/supabase";
import { createClient } from "@supabase/supabase-js";
import pdfRequest from "pdf-parse";

// Add robust parsing for PDF
async function parsePdf(buffer: Buffer): Promise<string> {
  try {
    const data = await pdfRequest(buffer);
    return data.text;
  } catch (e) {
    console.error("PDF Parse Error", e);
    throw new Error("Failed to parse PDF");
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const providerAddress = formData.get("providerAddress") as string;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // 1. Convert File to Buffer/Text
    const buffer = Buffer.from(await file.arrayBuffer());
    let text = "";

    if (file.type === "application/pdf") {
      text = await parsePdf(buffer);
    } else {
      text = buffer.toString("utf-8");
    }

    // 2. Chunking
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });

    // Add metadata
    const docs = await splitter.createDocuments([text], {
      source: file.name,
      provider: providerAddress || "unknown",
      // In a real app, you'd upload to IPFS here and store the CID
      // cid: "Qm..."
    });

    // 3. Embedding & Storage (Supabase)
    // Validate env vars
    if (
      !process.env.SUPABASE_URL ||
      !process.env.SUPABASE_KEY ||
      !process.env.OPENAI_API_KEY
    ) {
      // Return mock success if envs are missing (for dev scaffold)
      console.warn("Missing generic env vars, skipping vector store for now.");
      return NextResponse.json({
        success: true,
        message: "Mock ingestion successful (Env vars missing)",
        chunks: docs.length,
        mockCid: "QmHash1234567890",
      });
    }

    const client = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_KEY,
    );

    const vectorStore = await SupabaseVectorStore.fromDocuments(
      docs,
      new OpenAIEmbeddings(),
      {
        client,
        tableName: "documents",
        queryName: "match_documents",
      },
    );

    return NextResponse.json({
      success: true,
      chunks: docs.length,
      message: "File ingested and embedded successfully",
    });
  } catch (error: any) {
    console.error("Ingest Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
