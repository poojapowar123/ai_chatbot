
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { GoogleGenAI } from "@google/genai";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed.",
    });
  }

  // Read the private API key from server environment
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "AI service configuration is missing.",
    });
  }

  try {
    const body = req.body as { messages?: ChatMessage[] };

    // Validate incoming messages
    if (
      !Array.isArray(body?.messages) ||
      body.messages.length === 0 ||
      body.messages.length > 30
    ) {
      return res.status(400).json({
        error: "Invalid conversation messages.",
      });
    }

    const validMessages = body.messages.every(
      (message) =>
        message &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string" &&
        message.content.trim().length > 0 &&
        message.content.length <= 10000
    );

    if (!validMessages) {
      return res.status(400).json({
        error: "One or more messages are invalid.",
      });
    }

    const conversation = body.messages.map((message) => ({
      role: message.role === "assistant" ? "model" as const : "user" as const,
      parts: [{ text: message.content }],
    }));

    // Initialize Gemini on the server
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContentStream({
      model: "gemini-3.8-flash",
      contents: conversation,
    });

    // Stream the response to the frontend
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("X-Content-Type-Options", "nosniff");

    for await (const chunk of response) {
      const text = chunk.text || "";

      if (text) {
        res.write(text);
      }
    }

    return res.end();
  } catch (error) {
    console.error("Gemini API error:", error);

    // If streaming has already started, terminate the response.
    if (res.headersSent) {
      return res.destroy();
    }

    return res.status(500).json({
      error: "Unable to generate a response. Please try again.",
    });
  }
}
