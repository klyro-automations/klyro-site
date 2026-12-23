// Run with: npm test. Free: no keys, no network. Claude's side of the talk is written out by hand below.
import assert from "node:assert/strict";
import { mock, test } from "node:test";
import type Anthropic from "@anthropic-ai/sdk";
import { answer, claudeRequest, CUT_OFF, DECLINED } from "./claude-answer.ts";
import { INSTRUCTIONS } from "./chat-prompt.ts";

type Event = Anthropic.MessageStreamEvent;
const say = (text: string) => ({ type: "content_block_delta", index: 1, delta: { type: "text_delta", text } }) as Event;
const think = (thinking: string) =>
  ({ type: "content_block_delta", index: 0, delta: { type: "thinking_delta", thinking } }) as Event;
const stop = (stop_reason: string) => ({ type: "message_delta", delta: { stop_reason } }) as Event;

async function reply(events: Event[], fault?: Error) {
  async function* claude() {
    yield* events;
    if (fault) throw fault;
  }
  let text = "";
  for await (const part of answer(claude(), "BACKUP")) text += part;
  return text;
}

test("the visitor sees Claude's answer, and never its thinking", async () => {
  assert.equal(await reply([think("hmm"), say("We build "), say("automations."), stop("end_turn")]), "We build automations.");
});

test("no answer at all: the visitor gets the ready-written one", async () => {
  assert.equal(await reply([stop("refusal")]), "BACKUP");
  assert.equal(await reply([think("still thinking"), stop("max_tokens")]), "BACKUP");
  const log = mock.method(console, "error", () => {});
  assert.equal(await reply([], new Error("spending limit reached")), "BACKUP");
  assert.equal(log.mock.callCount(), 1);
  log.mock.restore();
});

test("an answer that stops halfway says so", async () => {
  assert.equal(await reply([say("First you"), stop("refusal")]), `First you${DECLINED}`);
  assert.equal(await reply([say("First you"), stop("max_tokens")]), `First you${CUT_OFF}`);
  const log = mock.method(console, "error", () => {});
  assert.equal(await reply([say("First you")], new Error("line dropped")), `First you${CUT_OFF}`);
  log.mock.restore();
});

test("the request suits Claude Haiku 5.5", () => {
  const request = claudeRequest([{ role: "user", content: "hi" }, { role: "assistant", content: "Sure, I" }]);
  assert.equal(request.model, "claude-haiku-5-5");
  assert.equal(request.output_config?.effort, "low");
  assert.ok(request.max_tokens >= 1024, "thinking comes out of the same allowance as the answer");
  for (const refused of ["temperature", "top_p", "top_k", "thinking"]) assert.equal(refused in request, false, refused);
  assert.equal(request.messages.at(-1)?.role, "user", "it refuses a request that ends with its own words");
});

test("the instructions promise nothing that isn't decided, and are straight about what Klyro is", () => {
  assert.doesNotMatch(INSTRUCTIONS, /£|\d-month|minimum|hello@|Director|VAT number/);
  assert.match(INSTRUCTIONS, /You are an AI/);
  assert.match(INSTRUCTIONS, /not a registered company/);
  assert.match(INSTRUCTIONS, /written proposal/);
  assert.match(INSTRUCTIONS, /no clients, results or case studies to show yet/);
  assert.match(INSTRUCTIONS, /hold for the whole conversation/);
});
