import Anthropic from "@anthropic-ai/sdk";
import { INSTRUCTIONS } from "./chat-prompt.ts";

// The cheapest current model, because anyone can open this page. KLYRO_CHAT_MODEL can name another one.
const MODEL = process.env.KLYRO_CHAT_MODEL ?? "claude-haiku-5-5";

// Claude's thinking comes out of this allowance too, so it is far more than four sentences need.
// It is also the most one answer can ever cost.
const MAX_TOKENS = 1500;

export const DECLINED = "… Sorry, I can't help with that one. For anything about your business, please book a free call.";
export const CUT_OFF = "… Sorry, that answer was cut short. Please ask again, or book a free call.";

export function claudeRequest(messages: Anthropic.MessageParam[]) {
  // Claude refuses a request that ends with its own words.
  const lastQuestion = messages.findLastIndex((m) => m.role === "user");
  return {
    model: MODEL,
    max_tokens: MAX_TOKENS,
    output_config: { effort: "low" },
    system: INSTRUCTIONS,
    messages: messages.slice(0, lastQuestion + 1),
  } satisfies Anthropic.MessageStreamParams;
}

/** Claude's answer, piece by piece. If Claude says nothing, the visitor gets the backup instead. */
export async function* answer(events: AsyncIterable<Anthropic.MessageStreamEvent>, backup: string) {
  let saidSomething = false;
  let ending: string | null = null;
  try {
    for await (const event of events) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta" && event.delta.text) {
        saidSomething = true;
        yield event.delta.text;
      } else if (event.type === "message_delta") {
        ending = event.delta.stop_reason;
      }
    }
  } catch (err) {
    if (err instanceof Anthropic.APIUserAbortError) return; // the visitor left
    ending = "error";
    console.error("Klyro chat: Claude didn't answer.", err);
  }
  if (!saidSomething) yield backup;
  else if (ending === "refusal") yield DECLINED;
  else if (ending !== "end_turn") yield CUT_OFF;
}
