import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { AI_CHAT } from "@/lib/chat-mode";
import { answer, claudeRequest } from "@/lib/claude-answer";
import { fromOurSite } from "@/lib/origin";
import { checkRateLimit, clientIdentifier } from "@/lib/rate-limit";
import { setAnswer } from "@/lib/set-answers";

export const runtime = "nodejs";

const MAX_MESSAGE_CHARS = 600;
const MAX_HISTORY_MESSAGES = 8;
const MAX_HISTORY_CHARS = 4000;

interface InMsg {
  role?: string;
  content?: unknown;
  text?: unknown;
}

const NO_INDEX = { "X-Robots-Tag": "noindex" } as const;

/** Plain-text response the client reads with the same streaming reader. */
function textResponse(body: string, status = 200, extraHeaders: HeadersInit = {}) {
  return new NextResponse(body, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      ...NO_INDEX,
      ...extraHeaders,
    },
  });
}

function asText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export async function POST(req: NextRequest) {
  if (!fromOurSite(req.headers)) {
    return textResponse("Forbidden", 403);
  }

  const body = await req.json().catch(() => ({}));

  const rawMessages: InMsg[] = Array.isArray(body?.messages) ? body.messages : [];
  const single = asText(body?.chatInput);

  let messages: Anthropic.MessageParam[] = rawMessages
    .map((m) => {
      const role = m.role === "agent" || m.role === "assistant" ? "assistant" : "user";
      const content = (asText(m.content) || asText(m.text)).slice(0, MAX_MESSAGE_CHARS);
      return { role: role as "user" | "assistant", content };
    })
    .filter((m) => m.content.trim().length > 0);

  if (single.trim()) {
    messages.push({ role: "user", content: single.slice(0, MAX_MESSAGE_CHARS) });
  }

  // Keep only the most recent turns, then trim from the front until under the
  // character budget. Both caps bound what we ever send to the API.
  messages = messages.slice(-MAX_HISTORY_MESSAGES);
  while (
    messages.length > 1 &&
    messages.reduce((n, m) => n + (m.content as string).length, 0) > MAX_HISTORY_CHARS
  ) {
    messages.shift();
  }

  // Anthropic requires the first message to be from the user.
  while (messages.length && messages[0].role === "assistant") messages.shift();

  const latest =
    [...messages].reverse().find((m) => m.role === "user")?.content ?? single;
  const latestText = typeof latest === "string" ? latest : "";

  if (!messages.length) {
    return textResponse(setAnswer(latestText));
  }

  const rate = await checkRateLimit(clientIdentifier(req));
  if (rate.why === "total") {
    // Everyone's share for now is used up. The set answers are free, so the visitor still gets one.
    return textResponse(setAnswer(latestText));
  }
  if (!rate.ok) {
    return textResponse(
      "You're sending messages a bit quickly — give me a moment. In the meantime, the fastest way to get specifics is the free automation audit call: hit \"Book a call\" at the top.",
      429,
      { "Retry-After": String(rate.retryAfter) },
    );
  }

  if (!AI_CHAT || !process.env.ANTHROPIC_API_KEY) {
    return textResponse(setAnswer(latestText));
  }

  // A visitor is waiting, so don't hang on for the usual ten minutes.
  const client = new Anthropic({ maxRetries: 1, timeout: 20_000 });
  const stream = client.messages.stream(claudeRequest(messages));
  const parts = answer(stream, setAnswer(latestText));
  const encoder = new TextEncoder();

  return new NextResponse(
    new ReadableStream<Uint8Array>({
      async pull(controller) {
        const { done, value } = await parts.next();
        if (done) controller.close();
        else controller.enqueue(encoder.encode(value));
      },
      cancel() {
        stream.abort();
      },
    }),
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Accel-Buffering": "no",
        ...NO_INDEX,
      },
    },
  );
}
