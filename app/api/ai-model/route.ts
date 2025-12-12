import { GoogleGenAI, Content } from "@google/genai";
import { NextResponse } from "next/server";

export const runtime = "edge";

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Google API key not configured" },
      { status: 500 }
    );
  }

  const ai = new GoogleGenAI({
    apiKey: apiKey,
  });

  try {
    const body = await req.json();

    if (!body.contents || !Array.isArray(body.contents)) {
      return NextResponse.json(
        { error: "Contents array is required" },
        { status: 400 }
      );
    }

    // Transform the format from your client to Gemini's expected format
    const contents: Content[] = body.contents.map((item: any) => ({
      role: item.role || "user",
      parts: [
        {
          text: item.content || item.text || "",
        },
      ],
    }));

    // Validate that we have valid content
    if (contents.length === 0 || !contents[0].parts?.[0]?.text) {
      return NextResponse.json(
        { error: "Invalid content format - text is required" },
        { status: 400 }
      );
    }

    console.log("Transformed contents:", JSON.stringify(contents, null, 2));

    const model = "gemini-2.5-flash";

    const responseStream = await ai.models.generateContentStream({
      model: model,
      contents: contents,
    });

    // Create encoder outside to reuse
    const encoder = new TextEncoder();

    // Create SSE stream
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          console.log("Starting stream...");

          for await (const chunk of responseStream) {
            const chunkText = chunk.text;
            console.log("Chunk received:", chunkText);

            // Send as SSE format
            const sseData = `data: ${JSON.stringify({ text: chunkText })}\n\n`;
            controller.enqueue(encoder.encode(sseData));

            // Force flush - this is important for streaming!
            // Without this, chunks might be buffered
          }

          // Send completion signal
          console.log("Stream complete, sending [DONE]");
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (streamError) {
          console.error("Stream processing error:", streamError);
          // Send error through SSE
          const errorData = `data: ${JSON.stringify({ error: String(streamError) })}\n\n`;
          controller.enqueue(encoder.encode(errorData));
          controller.close();
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no", // Disable nginx buffering
      },
    });
  } catch (error) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      {
        error: "Failed to generate content",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
