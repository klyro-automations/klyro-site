// Run with: npm test. Free: no keys, no network.
import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { fromOurSite } from "./origin.ts";
import { checkRateLimit, clientIdentifier, resetMemory } from "./rate-limit.ts";

const DAY = 86_400_000;
beforeEach(() => {
  mock.timers.reset();
  mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-23T09:00:00Z") });
  resetMemory();
});

const headers = (h: Record<string, string>) => new Headers(h);
const HOST = { host: "klyroautomations.com" };

test("the chat answers our own pages, on every address the site has", () => {
  for (const site of ["https://klyroautomations.com", "https://www.klyroautomations.com", "https://klyro-site-five.vercel.app"]) {
    assert.equal(fromOurSite(headers({ ...HOST, origin: site })), true, site);
  }
  assert.equal(fromOurSite(headers({ host: "localhost:3002", origin: "http://localhost:3002" })), true);
  assert.equal(fromOurSite(headers({ host: "klyro-site-abc.vercel.app", origin: "https://klyro-site-abc.vercel.app" })), true);
});

test("and nobody else's", () => {
  for (const origin of [
    "https://klyroautomations.com.evil.example", "https://evil.example", "https://klyroautomations.com@evil.example", "http://klyroautomations.com.",
    "https://notklyroautomations.com", "https://klyroautomations.com:8443", "https://klyro-site.vercel.app", "null", "", "not an address",
  ]) assert.equal(fromOurSite(headers({ ...HOST, origin })), false, origin);
  assert.equal(fromOurSite(headers(HOST)), false, "no origin at all: every browser sends one");
});

test("one visitor: 8 a minute and 40 a day", async () => {
  for (let i = 0; i < 8; i++) assert.equal((await checkRateLimit("a")).ok, true);
  const over = await checkRateLimit("a");
  assert.deepEqual([over.ok, over.why, over.retryAfter], [false, "visitor", 60]);
  assert.equal((await checkRateLimit("b")).ok, true);
  let answered = 8;
  for (let m = 0; m < 60; m++) {
    mock.timers.tick(60_000);
    if ((await checkRateLimit("a")).ok) answered++;
  }
  assert.equal(answered, 40);
  mock.timers.tick(DAY);
  assert.equal((await checkRateLimit("a")).ok, true);
});

test("everyone together: 30 a minute and 300 a day, however many visitors there are", async () => {
  let inOneMinute = 0;
  for (let i = 0; i < 200; i++) if ((await checkRateLimit(`v${i}`)).ok) inOneMinute++;
  assert.equal(inOneMinute, 30);
  assert.equal((await checkRateLimit("new")).why, "total");
  let day = 30;
  for (let m = 0; m < 100; m++) {
    mock.timers.tick(60_000);
    for (let i = 0; i < 10; i++) if ((await checkRateLimit(`m${m}-${i}`)).ok) day++;
  }
  assert.equal(day, 300);
  mock.timers.tick(DAY);
  assert.equal((await checkRateLimit("tomorrow")).ok, true);
});

test("a visitor who is refused doesn't use up everyone else's share", async () => {
  for (let i = 0; i < 500; i++) await checkRateLimit("greedy");
  let others = 0;
  for (let i = 0; i < 50; i++) if ((await checkRateLimit(`v${i}`)).ok) others++;
  assert.equal(others, 22);
});

test("a visitor can't become a new one by changing the end of their address", () => {
  const id = (ip: string) => clientIdentifier(new Request("https://x.example", { headers: { "x-forwarded-for": ip } }));
  assert.equal(id("2001:db8:1:2:aaaa::1"), id("2001:db8:1:2:bbbb:cccc:dddd:eeee"));
  assert.equal(id("2001:db8::1"), id("2001:0db8:0:0:9::5"));
  assert.notEqual(id("2001:db8:1:2::1"), id("2001:db8:1:3::1"));
  assert.notEqual(id("203.0.113.7"), id("203.0.113.8"));
  assert.equal(id("203.0.113.7, 10.0.0.1"), id("203.0.113.7"));
  assert.equal(id("::ffff:203.0.113.7"), id("203.0.113.7"));
});
