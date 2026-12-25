import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { AI_CHAT } from "@/lib/chat-mode";
import { readEmail, runDemo } from "@/lib/demo-assistant";
import type { DemoEvent } from "@/lib/demo-events";
import { fromOurSite } from "@/lib/origin";
import { checkRateLimit, clientIdentifier } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } as const;
const line = (event: DemoEvent) => JSON.stringify(event) + "\n";

/** Sorts one made-up email and drafts a reply, one line of JSON per step. Nothing is saved or sent. */
export async function POST(req: NextRequest) {
  if (!fromOurSite(req.headers)) return new NextResponse(null, { status: 403, headers: HEADERS });

  const email = readEmail(await req.json().catch(() => null));
  if (!email) return new NextResponse(null, { status: 400, headers: HEADERS });

  const ndjson = { ...HEADERS, "Content-Type": "application/x-ndjson; charset=utf-8", "X-Accel-Buffering": "no" };
  // The same switch as the chat: the AI is on for both, or for neither.
  const off = !AI_CHAT || !process.env.ANTHROPIC_API_KEY;
  const rate = off ? null : await checkRateLimit(clientIdentifier(req), "demo");
  if (rate?.why === "visitor") {
    return new NextResponse(null, { status: 429, headers: { ...HEADERS, "Retry-After": String(rate.retryAfter) } });
  }
  if (!rate?.ok) return new NextResponse(line({ step: "unavailable" }), { headers: ndjson });

  // Someone is watching, so don't hang on for the usual ten minutes.
  const client = new Anthropic({ maxRetries: 1, timeout: 20_000 });
  const events = runDemo((request) => client.messages.create(request, { signal: req.signal }), email);
  const encoder = new TextEncoder();
  return new NextResponse(
    new ReadableStream<Uint8Array>({
      async pull(controller) {
        const { done, value } = await events.next();
        if (done) controller.close();
        else controller.enqueue(encoder.encode(line(value)));
      },
    }),
    { headers: ndjson },
  );
}
