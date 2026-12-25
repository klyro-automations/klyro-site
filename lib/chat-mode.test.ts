// Run with: npm test. Free: no keys, no network.
import assert from "node:assert/strict";
import { test } from "node:test";
import { chatWording } from "./chat-mode.ts";

const onScreen = ({ privacy, ...chat }: ReturnType<typeof chatWording>) => {
  assert.ok(privacy);
  return JSON.stringify(chat);
};

test("while the chat gives set answers, it never calls itself AI, and the privacy page agrees", () => {
  const off = chatWording(false);
  assert.doesNotMatch(onScreen(off), /\bAI\b|Claude|Anthropic/);
  assert.match(off.privacy.chat, /ready-written answers/);
  assert.doesNotMatch(off.privacy.chat + off.privacy.demo + off.privacy.kept, /Claude|Anthropic/);
});

test("once Claude answers, the chat says it is AI, and the privacy page says where messages go", () => {
  const on = chatWording(true);
  for (const words of [on.menu, on.greeting, on.description, on.status]) assert.match(words, /\bAI\b/);
  assert.match(on.note ?? "", /Anthropic/);
  assert.match(on.privacy.chat, /Claude, made by Anthropic/);
  assert.match(on.privacy.anthropic, /website chat and the demo page/);
  assert.match(on.privacy.demo, /goes to our website’s server and then to Anthropic/);
  assert.match(on.privacy.kept, /Anthropic normally deletes them within 30 days/);
  assert.doesNotMatch(on.privacy.chat, /ready-written/);
});
