// Shared by the server and the browser: what the demo tells the page, one line of JSON at a time.

export const MAX_EMAIL = 1500; // characters a visitor can type

export const KINDS = ["viewing_request", "property_question", "not_an_enquiry", "complaint_or_urgent", "other"] as const;
export type Kind = (typeof KINDS)[number];

/** Why a person has to answer: the assistant writes nothing for these. */
export type Why = "complaint" | "unclear" | "trick" | "unsure" | "check";

export type DemoEvent =
  | { step: "sorted"; kind: Kind }
  | { step: "draft"; reply: string }
  | { step: "person"; why: Why }
  | { step: "filed" }
  | { step: "unavailable" };

/** Reads the events as they arrive. The connection can cut a line, or even a letter, in two. */
export async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<DemoEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let rest = "";
  for (;;) {
    const { done, value } = await reader.read();
    rest += done ? decoder.decode() : decoder.decode(value, { stream: true });
    const lines = rest.split("\n");
    rest = lines.pop() ?? "";
    for (const line of lines) if (line) yield JSON.parse(line) as DemoEvent;
    if (done) return;
  }
}
