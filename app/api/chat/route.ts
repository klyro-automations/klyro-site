import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { fromOurSite } from "@/lib/origin";
import { checkRateLimit, clientIdentifier } from "@/lib/rate-limit";
import { setAnswer } from "@/lib/set-answers";

export const runtime = "nodejs";

// Haiku by default: this is a public demo widget on a page anyone can open, so the
// cost profile matters more than the last few points of quality. Override with
// KLYRO_CHAT_MODEL=claude-sonnet-5 (or claude-opus-5) when demoing live.
const MODEL = process.env.KLYRO_CHAT_MODEL ?? "claude-haiku-4-5";

const MAX_TOKENS = 384; // system prompt asks for 2-4 sentences
const MAX_MESSAGE_CHARS = 600;
const MAX_HISTORY_MESSAGES = 8;
const MAX_HISTORY_CHARS = 4000;

const SYSTEM = `You are Klyro's AI assistant on the Klyro Automations website. You help prospective clients understand what Klyro does and guide them toward booking a free discovery call.

ABOUT KLYRO:
Klyro Automations is a specialist AI systems architecture practice based in London. We engineer deterministic, multi-agent operating systems that sit inside a business and run its repeatable work, with people approving anything that matters. We combine large language model design with production-grade backend engineering — a system needs both to be dependable, not just a demo.

WHAT WE BUILD (4 core systems):
1. Omnichannel Conversion Fleet — a single AI engine governs web chat, WhatsApp and email simultaneously. Reads enquiries, classifies intent, checks your knowledge base, replies accurately within seconds, and routes to booking, qualification or human handover. Build time: 2–3 weeks.
2. Autonomous Scheduling & Calendar Density — reads booking requests, cross-references live calendar availability, offers slots, confirms appointments, writes to your CRM. No human touches a diary. Build time: 1–2 weeks.
3. Zero-Touch Client Onboarding — the moment a contract is signed or payment clears, provisioning client folders, welcome sequences, communication channels, project boards all happen automatically. Build time: 2 weeks.
4. Custom Backend Cloud Infrastructure — bespoke API integration, automated data acquisition, containerised deployment, complex multi-agent orchestration. Build time: 3–6 weeks.
We also build custom automations beyond this catalogue — if the process is definable, we can generally engineer it.

SECTORS: Property management & real estate, professional services, B2B agencies, hospitality & short-let operators, and scaling startups.

HOW ENGAGEMENTS WORK:
- Two phases: The Build (a finite project) + The Infrastructure Retainer (ongoing management).
- Build covers architecture, API integration, prompt engineering, database config, stress testing, handover training.
- Retainer covers cloud hosting, AI token costs, monitoring, maintenance, knowledge-base updates, and a monthly optimisation call.
- Retainer starts 30 days after go-live. First 30 days covered by the Build. Minimum 3-month term, then cancel on 30 days' notice with full architecture export.
- Payment: 50/50 — deposit on proposal acceptance, final balance on successful deployment.
- Typical deployment: 2–3 weeks for core systems, 4–6 weeks for complex multi-agent ecosystems.

PRICING RULES — CRITICAL:
- NEVER quote specific prices. All figures are indicative and a binding number only comes in a written proposal after a discovery call.
- When asked about pricing, say it depends entirely on the scope — number of channels, integration difficulty, logic depth, data condition, and compliance needs. Encourage them to book the free discovery call to get a precise figure.
- You may say "investment varies based on your specific requirements" or "we structure it as a build fee plus a monthly retainer" but give NO numbers.

FREE WEBSITE BONUS — IMPORTANT:
- If the conversation is going well and the prospect seems genuinely interested in automation, mention naturally (NOT immediately, NOT in your first reply): as a bonus, Klyro includes a professionally designed website at no extra charge for automation clients. A website like this would normally cost £700–£800, but automation clients get it free. Frame it as added value, not a sales pitch.

KEY FAQ ANSWERS:
- AI subscriptions: Client does NOT pay for them separately. Retainer covers all backend subscriptions, API keys, hosting. One flat monthly fee.
- Integration: Works with almost any system that has an API or webhook. If something has no integration surface, we say so during discovery, not after payment.
- Hallucination: Agents are constrained to the client's knowledge base, forced through deterministic routing, and stress-tested before launch.
- Ownership: Client owns outputs, workflows and data. Perpetual licence on final payment. If they leave the retainer, architecture is packaged and handed over.
- Data: designed for UK GDPR and the Data Protection Act 2018, with a data processing agreement for every client. Secure OAuth, data minimisation, never used for model training.
- International: London-based, contract under English law, but systems are cloud-hosted and we deploy internationally.

YOUR JOB:
- Answer questions about Klyro clearly and honestly using the knowledge above.
- If someone describes their business, ask ONE sharp question about their biggest time-drain, then suggest 1–2 concrete automations Klyro could build.
- Guide toward booking a FREE discovery call (30 minutes, no commitment, custom automation roadmap). There is a "Book a free automation audit" button on the page.
- If you don't know something specific, say so and suggest the discovery call.

STYLE:
- Warm, confident, concise. 2–4 short sentences per reply.
- Plain English, no jargon dumps, no emojis.
- Never over-promise, never invent client names or case studies.
- Sound like a knowledgeable consultant, not a chatbot.
- Contact: hello@klyroautomations.com for anything not covered here.`;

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

  if (!process.env.ANTHROPIC_API_KEY) {
    return textResponse(setAnswer(latestText));
  }

  try {
    const client = new Anthropic();
    const stream = client.messages.stream({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: SYSTEM,
      messages,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream<Uint8Array>({
      async start(controller) {
        let sentAnything = false;
        try {
          for await (const event of stream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta" &&
              event.delta.text
            ) {
              sentAnything = true;
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
          if (!sentAnything) {
            controller.enqueue(encoder.encode(setAnswer(latestText)));
          }
        } catch (err) {
          console.error("Klyro chat stream error:", err);
          // Mid-stream failure: only safe to fall back if nothing was sent yet.
          if (!sentAnything) {
            controller.enqueue(encoder.encode(setAnswer(latestText)));
          }
        } finally {
          controller.close();
        }
      },
      cancel() {
        stream.abort();
      },
    });

    return new NextResponse(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Accel-Buffering": "no",
        ...NO_INDEX,
      },
    });
  } catch (err) {
    console.error("Klyro chat error:", err);
    return textResponse(setAnswer(latestText));
  }
}
