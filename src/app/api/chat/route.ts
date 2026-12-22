import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

type HistoryItem = {
  role: "user" | "model";
  text: string;
};

const MAX_MESSAGE_CHARS = 2000;
const MAX_HISTORY_ITEMS = 10;
const MAX_HISTORY_ITEM_CHARS = 1500;

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`chat:${ip}`, 15, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Please wait ${limit.retryAfterSec}s.` },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "AI chat is not configured (missing GOOGLE_GEMINI_API_KEY)." },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const rawMessage = body.message;
    if (typeof rawMessage !== "string" || !rawMessage.trim()) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const message = rawMessage.trim().slice(0, MAX_MESSAGE_CHARS);

    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const safeHistory: HistoryItem[] = rawHistory
      .filter(
        (item: unknown): item is HistoryItem =>
          typeof item === "object" &&
          item !== null &&
          ((item as HistoryItem).role === "user" ||
            (item as HistoryItem).role === "model") &&
          typeof (item as HistoryItem).text === "string" &&
          (item as HistoryItem).text.trim().length > 0
      )
      .slice(-MAX_HISTORY_ITEMS)
      .map((item: HistoryItem) => ({
        role: item.role,
        text: item.text.trim().slice(0, MAX_HISTORY_ITEM_CHARS),
      }));

    // Gemini chat requires history to start with a 'user' message
    while (safeHistory.length > 0 && safeHistory[0].role !== "user") {
      safeHistory.shift();
    }

    const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction:
        "You are ReadyTechCareer's friendly AI coding mentor. Help users with data structures, algorithms, C/C++/Java debugging, complexity analysis, and tech career prep. Format answers clearly in Markdown with fenced code blocks when sharing code. Keep responses concise and practical.",
    });

    const chat = model.startChat({
      history: safeHistory.map((item) => ({
        role: item.role,
        parts: [{ text: item.text }],
      })),
    });

    const result = await chat.sendMessage(message);
    const reply = result.response.text();

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("[CHAT_POST] Error:", error);
    return NextResponse.json(
      { error: "Failed to get AI response. Please try again." },
      { status: 500 }
    );
  }
}
