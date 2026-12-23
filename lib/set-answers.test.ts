// Run with: npm test. Free: no keys, no network.
import assert from "node:assert/strict";
import { test } from "node:test";
import { setAnswer } from "./set-answers.ts";

// The four buttons in components/agent-chat.tsx.
const BUTTONS = ["What do you build?", "How much does it cost?", "Which tasks can be automated?", "How do we get started?"];
const TYPED = ["hello", "are you a real AI?", "can you analyse my business", "is it safe", "how long does it take", "we are a lettings agency", ""];

test("a set answer never says it is AI, or offers to work something out itself", () => {
  for (const question of [...BUTTONS, ...TYPED]) {
    assert.doesNotMatch(setAnswer(question), /\bI'm\b|\bI am\b|\bI can\b|\bI'll\b|\bOnce I\b/, question);
  }
});

test("each button gets its own answer", () => {
  assert.equal(new Set(BUTTONS.map(setAnswer)).size, BUTTONS.length);
});
