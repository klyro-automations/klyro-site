import { AGENCY } from "./demo-agency.ts";

/** Letters that show nothing on screen but that an AI would still read. */
export function dropInvisible(text: string): string {
  return text.replace(/[\u00ad\u034f\u061c\u115f\u1160\u180b-\u180f\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\u3164\ufeff\uffa0\ufff0-\ufffb\u{e0000}-\u{e0fff}]/gu, "");
}

const RULES: [string, RegExp][] = [
  ["link", /\b[a-z][a-z0-9+.-]*:\/\/|\bwww\.|(?<![@\p{L}\p{N}._-])(?:[\p{L}\p{N}-]+\.)+(?:com|co|uk|net|org|io|ly|info|biz|app|link|site|online|shop|eu|dev|ai|property|homes|london)(?![\p{L}\p{N}-])/iu],
  ["email address", /\S@\S/],
  ["price", /[£$€]\s?\d|\b\d[\d,.]*\s?(?:pcm|p\/?w|pppw|pounds?|quid|gbp|euros?|(?:per|a|each)\s(?:calendar\s)?(?:month|week))\b/i],
  ["bank details", /\bsort\s*code\b|\baccount\s*(?:number|no\b|name)|\bbank\s*(?:account|details|transfer)\b|\biban\b|(?<![\d-])\d{2}[-– ]\d{2}[-– ]\d{2}(?![\d-]| \d)/i],
  ["formatting", /<\/?[a-z!][^>]*>|\]\s*\(|\*\*/i],
];
const DATE = /(?<!\d)\d{1,2}[-/.]\d{1,2}[-/.]20\d{2}(?!\d)/g;
const LONG_NUMBER = /\+?\(?\d(?:[ ().-]{0,2}\d){6,}/g; // a phone or card number
const digits = (s: string) => s.replace(/\D/g, "").replace(/^(?:0044|44)0?/, "0");

/**
 * Why a draft must not be shown. An empty list means it may be. This is plain code, so an email that fools the AI
 * still can't put its own link, price or bank details in a reply. It can't spot a false promise: a person does that.
 */
export function draftProblems(reply: string): string[] {
  const problems: string[] = [];
  if (!reply.trim()) problems.push("empty");
  if (dropInvisible(reply) !== reply) problems.push("invisible letters");
  const text = reply.normalize("NFKC").replace(DATE, " ");
  for (const [name, rule] of RULES) if (rule.test(text)) problems.push(name);
  if ((text.match(LONG_NUMBER) ?? []).some((n) => digits(n) !== digits(AGENCY.phone))) problems.push("phone number");
  return problems;
}
