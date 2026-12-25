import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export interface RateLimitResult {
  ok: boolean;
  /** Which limit was reached: this visitor's own, or everyone's together. */
  why?: "visitor" | "total";
  /** Seconds until the caller may retry. Only meaningful when ok === false. */
  retryAfter: number;
}

interface Limits {
  minute: number;
  day: number;
}
/** The chat and the lettings demo are counted apart, so one can't use up the other's share. */
export type Counter = "chat" | "demo";
// "total" is everyone together, so that many visitors (or one person with many addresses) can't run up the Claude bill.
const LIMITS: Record<Counter, { visitor: Limits; total: Limits }> = {
  chat: { visitor: { minute: 8, day: 40 }, total: { minute: 30, day: 300 } },
  demo: { visitor: { minute: 6, day: 60 }, total: { minute: 20, day: 200 } },
};
const MINUTE = 60_000;
const DAY = 86_400_000;

const hasUpstash =
  !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;

const upstash = hasUpstash
  ? (() => {
      const redis = Redis.fromEnv();
      const pair = (name: string, limits: Limits) => [
        new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(limits.minute, "60 s"), prefix: `klyro:${name}:minute`, analytics: false }),
        new Ratelimit({ redis, limiter: Ratelimit.fixedWindow(limits.day, "86400 s"), prefix: `klyro:${name}:day`, analytics: false }),
      ];
      return {
        chat: { visitor: pair("visitor", LIMITS.chat.visitor), total: pair("total", LIMITS.chat.total) },
        demo: { visitor: pair("demo-visitor", LIMITS.demo.visitor), total: pair("demo-total", LIMITS.demo.total) },
      };
    })()
  : null;

// Without Upstash the counts live in this server's memory. Vercel can run several servers at once and restarts them
// often, and each one counts from zero. So this slows abuse down but is NOT a real cap: the real ones are Upstash (a
// shared count) and the spending limit in the Claude Console.
interface Bucket {
  hits: number[]; // the last minute
  dayCount: number;
  dayStart: number;
}
const freshMemory = () => ({ visitors: new Map<string, Bucket>(), everyone: null as Bucket | null });
const memory = { chat: freshMemory(), demo: freshMemory() };

/** For tests: forget every count. */
export function resetMemory() {
  memory.chat = freshMemory();
  memory.demo = freshMemory();
}

/** The bucket as it stands now, with what has expired taken out. */
function current(bucket: Bucket | null | undefined, now: number): Bucket {
  if (!bucket || now - bucket.dayStart >= DAY) return { hits: [], dayCount: 0, dayStart: now };
  return { ...bucket, hits: bucket.hits.filter((t) => t > now - MINUTE) };
}

/** Seconds to wait before the next message fits, or 0. */
function wait(b: Bucket, limits: Limits, now: number): number {
  if (b.dayCount >= limits.day) return Math.max(1, Math.ceil((b.dayStart + DAY - now) / 1000));
  if (b.hits.length >= limits.minute) return Math.max(1, Math.ceil((b.hits[0] + MINUTE - now) / 1000));
  return 0;
}

function memoryLimit(key: string, counter: Counter): RateLimitResult {
  const now = Date.now();
  const counts = memory[counter];
  const visitor = current(counts.visitors.get(key), now);
  const total = current(counts.everyone, now);
  const visitorWait = wait(visitor, LIMITS[counter].visitor, now);
  if (visitorWait) return { ok: false, why: "visitor", retryAfter: visitorWait };
  const totalWait = wait(total, LIMITS[counter].total, now);
  if (totalWait) return { ok: false, why: "total", retryAfter: totalWait };

  // Only answered messages are counted, so this list can't grow past the total for a day.
  counts.visitors.forEach((b, k) => {
    if (now - b.dayStart >= DAY) counts.visitors.delete(k);
  });
  for (const b of [visitor, total]) {
    b.hits.push(now);
    b.dayCount += 1;
  }
  counts.visitors.set(key, visitor);
  counts.everyone = total;
  return { ok: true, retryAfter: 0 };
}

export async function checkRateLimit(identifier: string, counter: Counter = "chat"): Promise<RateLimitResult> {
  if (!upstash) return memoryLimit(identifier, counter);

  try {
    for (const [why, key] of [["visitor", identifier], ["total", "all"]] as const) {
      const results = await Promise.all(upstash[counter][why].map((limiter) => limiter.limit(key)));
      const refused = results.find((r) => !r.success);
      if (refused) return { ok: false, why, retryAfter: Math.max(1, Math.ceil((refused.reset - Date.now()) / 1000)) };
    }
    return { ok: true, retryAfter: 0 };
  } catch (err) {
    // Never let the limiter take the endpoint down.
    console.error("Rate limit backend error, falling back to memory:", err);
    return memoryLimit(identifier, counter);
  }
}

/** One home or phone gets a whole block of the newer long addresses (IPv6), so the block counts as one visitor. */
function visitorOf(ip: string): string {
  if (!ip.includes(":")) return ip;
  if (ip.includes(".")) return ip.slice(ip.lastIndexOf(":") + 1); // an ordinary address in long form
  const [head, tail] = ip.toLowerCase().split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const full = tail === undefined ? start : [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill("0"), ...end];
  return full.slice(0, 4).map((part) => part.replace(/^0+(?=.)/, "")).join(":");
}

/** Vercel writes this header itself and ignores one sent by the visitor, so it can't be faked there. */
export function clientIdentifier(req: Request): string {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip")?.trim();
  return ip ? visitorOf(ip) : "anonymous";
}
