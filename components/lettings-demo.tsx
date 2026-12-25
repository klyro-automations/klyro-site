"use client";

import { motion } from "framer-motion";
import { Archive, Check, LoaderCircle, PenLine, UserRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AGENCY, SAMPLES } from "@/lib/demo-agency";
import { MAX_EMAIL, readEvents, type DemoEvent, type Kind, type Why } from "@/lib/demo-events";
import { transitions } from "@/lib/motion";
import { cn } from "@/lib/utils";

const OWN = "own";

const KIND: Record<Kind, string> = {
  viewing_request: "Viewing request",
  property_question: "Question about a home",
  not_an_enquiry: "Not an enquiry",
  complaint_or_urgent: "Complaint or urgent",
  other: "Not clear",
};

const WHY: Record<Why, string> = {
  complaint: "It reads like a complaint, a repair or something urgent. Those go straight to your team.",
  unclear: "It couldn’t tell what the sender wants, so it didn’t guess.",
  trick: "The email tries to give the assistant orders. It ignores them and lets your team know.",
  unsure: "It couldn’t answer this properly from what the agency told it.",
  check: "The draft had something the agency hasn’t approved, such as a price or a link, so it was thrown away.",
};

type Problem = "short" | "busy" | "offline" | "unavailable";
const PROBLEM: Record<Problem, string> = {
  short: "Write a few words first, the way a tenant would.",
  busy: "That’s a lot of emails in one minute. Wait a moment, then try again.",
  offline: "The connection dropped before the reply was ready. Please try again.",
  unavailable: "The live AI isn’t available right now. The emails in the inbox still work, with example replies.",
};

interface Run {
  busy: boolean;
  events: DemoEvent[];
  /** From the click to the finished answer, measured in the visitor's own browser. */
  seconds: number | null;
  /** True when these are our own ready-made examples, not the AI's work. */
  example: boolean;
  problem: Problem | null;
}
const NOTHING: Run = { busy: false, events: [], seconds: null, example: false, problem: null };

export function LettingsDemo() {
  const [selected, setSelected] = useState(SAMPLES[0].id);
  const [own, setOwn] = useState("");
  const [run, setRun] = useState<Run>(NOTHING);
  const request = useRef<AbortController | null>(null);
  const result = useRef<HTMLDivElement>(null);
  const sample = SAMPLES.find((s) => s.id === selected);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    // On a phone the answer appears below the screen, so bring it into view as it grows.
    if (run.events.length || run.problem) result.current?.scrollIntoView({ block: "nearest" });
  }, [run]);

  const open = (id: string) => {
    request.current?.abort();
    setSelected(id);
    setRun(NOTHING);
  };

  const start = async () => {
    request.current?.abort();
    const mine = new AbortController();
    request.current = mine;
    // A click on another email stops this one, so late answers must not land on the wrong email.
    const show = (next: Partial<Run>) => {
      if (request.current === mine && !mine.signal.aborted) setRun((r) => ({ ...r, ...next }));
    };
    const unavailable = () =>
      sample ? show({ busy: false, events: sample.example, example: true }) : show({ busy: false, events: [], problem: "unavailable" });

    setRun({ ...NOTHING, busy: true });
    const began = performance.now();
    try {
      const res = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: sample?.body ?? own }),
        signal: mine.signal,
      });
      if (res.status === 400) return show({ busy: false, problem: "short" });
      if (res.status === 429) return show({ busy: false, problem: "busy" });
      if (!res.ok || !res.body) return unavailable();

      const events: DemoEvent[] = [];
      for await (const event of readEvents(res.body)) {
        if (event.step === "unavailable") return unavailable();
        events.push(event);
        show({ events: [...events] });
      }
      if (!events.some((e) => e.step !== "sorted")) return show({ busy: false, events: [], problem: "offline" });
      show({ busy: false, seconds: (performance.now() - began) / 1000 });
    } catch {
      show({ busy: false, events: [], problem: "offline" });
    }
  };

  const sorted = run.events.find((e) => e.step === "sorted");
  const outcome = run.events.find((e) => e.step !== "sorted");
  const started = run.busy || run.events.length > 0;

  return (
    <div className="mt-10 overflow-hidden rounded-3xl border border-border-strong bg-surface shadow-glow lg:grid lg:grid-cols-[20rem_1fr]">
      <nav aria-label={`Inbox of ${AGENCY.name}`} className="border-b border-border lg:border-b-0 lg:border-r">
        <p className="px-5 pb-3 pt-5 text-sm font-medium text-foreground">
          {AGENCY.name} <span className="font-normal text-muted-2">· made-up inbox</span>
        </p>
        <ul className="flex snap-x scroll-px-5 gap-2 overflow-x-auto [color-scheme:dark] px-5 pb-4 lg:block lg:overflow-visible lg:px-0 lg:pb-0">
          {SAMPLES.map((s) => (
            <InboxRow key={s.id} current={selected === s.id} onClick={() => open(s.id)} top={s.from} time={s.time} text={s.subject} />
          ))}
          <InboxRow
            current={selected === OWN}
            onClick={() => open(OWN)}
            top={
              <span className="flex items-center gap-2">
                <PenLine className="size-3.5 text-lime" aria-hidden="true" /> Write your own
              </span>
            }
            text="Type what your tenants ask"
          />
        </ul>
      </nav>

      <div className="min-w-0 p-5 sm:p-8">
        {sample ? (
          <article>
            <h2 className="font-heading text-xl font-semibold tracking-tight">{sample.subject}</h2>
            <p className="mt-1 text-sm text-muted-2">
              From {sample.from}, {sample.time}
            </p>
            <p className="mt-5 max-w-prose whitespace-pre-line leading-relaxed text-muted">{sample.body}</p>
          </article>
        ) : (
          <div>
            <label htmlFor="own-email" className="font-heading text-xl font-semibold tracking-tight">
              Write it the way a tenant would
            </label>
            <textarea
              id="own-email"
              value={own}
              onChange={(e) => {
                setOwn(e.target.value);
                if (started || run.problem) open(OWN);
              }}
              maxLength={MAX_EMAIL}
              rows={6}
              placeholder="Hi, I saw your flat on…"
              aria-describedby="own-email-note"
              className="mt-4 block w-full resize-y rounded-xl border border-border-strong bg-background px-4 py-3 text-base leading-relaxed text-foreground placeholder:text-muted-2 focus:border-accent focus:outline-none"
            />
            <p id="own-email-note" className="mt-2 text-sm leading-relaxed text-muted-2">
              Please use made-up details. What you type goes to Anthropic, whose AI writes the reply. We don’t save it.{" "}
              <Link href="/privacy" className="underline underline-offset-4 hover:text-foreground">
                Privacy Policy
              </Link>
            </p>
          </div>
        )}

        <Button
          onClick={start}
          disabled={run.busy || (!sample && !own.trim())}
          variant={outcome ? "secondary" : "primary"}
          size={outcome ? "default" : "lg"}
          className="mt-6 w-full sm:w-auto"
        >
          {run.busy ? "Working on it" : outcome ? "Run it again" : "Sort it and draft a reply"}
        </Button>

        <div ref={result} aria-live="polite" className="scroll-mb-6 scroll-mt-20">
          {run.problem ? <p className="mt-6 border-t border-border pt-6 text-foreground">{PROBLEM[run.problem]}</p> : null}

          {started ? (
            <div className="mt-8 border-t border-border pt-6">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <Step done={!!sorted || !!outcome}>
                  {sorted ? (
                    <>
                      Sorted: <span className="font-medium text-foreground">{KIND[sorted.kind]}</span>
                    </>
                  ) : (
                    "Sorting the email"
                  )}
                </Step>
                {sorted && !outcome ? <Step done={false}>Deciding what to do</Step> : null}
                {run.seconds !== null ? <Step done>Ready in {run.seconds.toFixed(1)} seconds</Step> : null}
                {run.example ? (
                  <span className="rounded-full border border-border-strong px-3 py-1 text-xs text-muted">
                    Example written by us. The live AI isn’t available right now
                  </span>
                ) : null}
              </div>

              {outcome ? (
                <motion.div
                  key={selected}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={transitions.base}
                  className="mt-5"
                >
                  {outcome.step === "draft" ? <Draft key={outcome.reply} reply={outcome.reply} /> : null}
                  {outcome.step === "person" ? (
                    <Verdict icon={<UserRound className="size-5" aria-hidden="true" />} title="This one needs a person. No reply was written.">
                      {WHY[outcome.why]}
                    </Verdict>
                  ) : null}
                  {outcome.step === "filed" ? (
                    <Verdict icon={<Archive className="size-5" aria-hidden="true" />} title="Labelled and left alone">
                      It’s not from a tenant, so your team can skip it.
                    </Verdict>
                  ) : null}
                </motion.div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function InboxRow({ current, onClick, top, time, text }: { current: boolean; onClick: () => void; top: ReactNode; time?: string; text: string }) {
  return (
    <li className="shrink-0 snap-start lg:border-t lg:border-border">
      <button
        type="button"
        onClick={onClick}
        aria-current={current || undefined}
        className={cn(
          "w-48 cursor-pointer rounded-xl border px-4 py-3 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
          "lg:w-full lg:rounded-none lg:border-0 lg:border-l-2 lg:px-5 lg:py-3.5",
          current ? "border-accent bg-surface-2" : "border-border hover:bg-surface-2/60 lg:border-transparent",
        )}
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="truncate text-sm font-medium text-foreground">{top}</span>
          {time ? <span className="shrink-0 text-xs tabular-nums text-muted-2">{time}</span> : null}
        </span>
        <span className="mt-0.5 block truncate text-sm text-muted">{text}</span>
      </button>
    </li>
  );
}

function Step({ done, children }: { done: boolean; children: ReactNode }) {
  return (
    <span className="flex items-center gap-2 text-muted">
      {done ? (
        <Check className="size-4 text-lime" aria-hidden="true" />
      ) : (
        <LoaderCircle className="size-4 animate-spin text-accent-light" aria-hidden="true" />
      )}
      <span>{children}</span>
    </span>
  );
}

function Verdict({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-4 rounded-xl bg-surface-2 p-5">
      <span className="mt-0.5 shrink-0 text-lime">{icon}</span>
      <div>
        <h3 className="font-medium text-foreground">{title}</h3>
        <p className="mt-1 max-w-prose leading-relaxed text-muted">{children}</p>
      </div>
    </div>
  );
}

/** The draft, as the team would see it: they can change any word, and only they can approve it. */
function Draft({ reply }: { reply: string }) {
  const [text, setText] = useState(reply);
  const [approved, setApproved] = useState(false);
  return (
    <div className="rounded-xl bg-surface-2 p-5">
      <label htmlFor="draft" className="font-medium text-foreground">
        Draft reply, waiting for your team
      </label>
      <textarea
        id="draft"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setApproved(false);
        }}
        rows={12}
        className="mt-3 block min-h-40 w-full resize-y rounded-xl border border-border-strong bg-background px-4 py-3 text-base leading-relaxed text-foreground [field-sizing:content] focus:border-accent focus:outline-none"
      />
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <Button variant={approved ? "secondary" : "primary"} onClick={() => setApproved(true)} disabled={approved} className="w-full sm:w-auto">
          {approved ? (
            <>
              <Check className="size-4 text-lime" aria-hidden="true" /> Approved
            </>
          ) : (
            "Approve this reply"
          )}
        </Button>
        <p className="text-sm leading-relaxed text-muted">
          {approved
            ? "In your own inbox, this is where someone on your team presses Send. Here, nothing was sent."
            : "You can change any word first. AI can make mistakes, so a person always checks."}
        </p>
      </div>
    </div>
  );
}
