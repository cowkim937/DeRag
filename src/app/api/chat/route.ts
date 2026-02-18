import { NextRequest, NextResponse } from "next/server";
import { ChatOpenAI, OpenAIEmbeddings } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";
import { SupabaseVectorStore } from "@langchain/community/vectorstores/supabase";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  try {
    const { message, tokenId, userAddress } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 },
      );
    }

    // 1. Token Gating / Access Control
    // Here we would verify:
    // a) User owns NFT(tokenId) via on-chain call (Viem/Wagmi)
    // b) User has remaining access credits
    // c) Signature verification (EIP-712)

    // MOCK Validation for now
    const hasAccess = true;
    if (!hasAccess) {
      return NextResponse.json(
        { error: "Unauthorized: Buy NFT License first" },
        { status: 403 },
      );
    }

    // 2. Retrieve Context from Vector Store
    if (
      !process.env.SUPABASE_URL ||
      !process.env.SUPABASE_KEY ||
      !process.env.OPENAI_API_KEY
    ) {
      // Mock response if env missing
      return NextResponse.json({
        answer:
          "This is a mock response because backend environment variables are missing. In production, this would use RAG.",
        sources: [],
      });
    }

    const client = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_KEY,
    );
    const vectorStore = new SupabaseVectorStore(new OpenAIEmbeddings(), {
      client,
      tableName: "documents",
      queryName: "match_documents",
    });

    // Search for context
    const results = await vectorStore.similaritySearch(message, 3);
    const context = results.map((doc: any) => doc.pageContent).join("\n\n");

    // 3. Generate Answer with LLM
    const model = new ChatOpenAI({
      modelName: "gpt-4-turbo-preview",
      temperature: 0,
    });

    const template = `You are an AI assistant powered by a decentralized knowledge base.
    Use the following pieces of context to answer the question at the end.
    If you don't know the answer, just say that you don't know, don't try to make up an answer.
    
    Context:
    {context}
    
    Question: {question}
    
    Answer:`;

    const prompt = PromptTemplate.fromTemplate(template);
    const chain = prompt.pipe(model);

    const response = await chain.invoke({
      context,
      question: message,
    });

    // 4. Return Answer (Context Isolation - do not return raw context unless needed for citations)
    return NextResponse.json({
      answer: response.content,
      // Optional: return citation metadata without full text
      sources: results.map((r: any) => r.metadata?.source || "Unknown"),
    });
  } catch (error: any) {
    console.error("Chat Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
