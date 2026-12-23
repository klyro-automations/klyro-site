import { MotionConfig } from "framer-motion";
import Link from "next/link";
import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { ThemeSection } from "@/components/ui/theme-section";

export const CONTACT_EMAIL = "alenantony@klyroautomations.com";

interface LegalPageProps {
  title: string;
  /** The day this wording went live, as people read it: "23 December 2026". */
  updated: string;
  intro: string;
  children: ReactNode;
}

/** The frame for the privacy and terms pages: plain text, no movement, easy to read. */
export function LegalPage({ title, updated, intro, children }: LegalPageProps) {
  return (
    <MotionConfig reducedMotion="user">
      <Navbar />
      <main className="container pb-24 pt-36 md:pt-44">
        <article className="mx-auto max-w-3xl">
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 text-sm text-muted-2">Last updated: {updated}</p>
          <p className="mt-6 text-lg leading-relaxed text-muted">{intro}</p>
          <div className="mt-14 space-y-12">{children}</div>
        </article>
      </main>
      <ThemeSection tone="light">
        <Footer />
      </ThemeSection>
    </MotionConfig>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
      <div className="mt-4 space-y-4 leading-relaxed text-muted">{children}</div>
    </section>
  );
}

export function LegalList({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-2 pl-5 marker:text-muted-2">{children}</ul>;
}

export function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-medium text-foreground">{children}</strong>;
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="text-foreground underline decoration-accent underline-offset-4 transition-colors duration-200 hover:text-accent-light"
    >
      {children}
    </Link>
  );
}

export function EmailLink() {
  return (
    <a
      href={`mailto:${CONTACT_EMAIL}`}
      className="break-words text-foreground underline decoration-accent underline-offset-4 transition-colors duration-200 hover:text-accent-light"
    >
      {CONTACT_EMAIL}
    </a>
  );
}

/** Two columns on a computer, one above the other on a phone. */
export function LegalRows({ rows }: { rows: { name: ReactNode; detail: ReactNode }[] }) {
  return (
    <dl className="divide-y divide-border rounded-2xl border border-border bg-surface">
      {rows.map((row, i) => (
        <div key={i} className="grid gap-1 px-5 py-4 sm:grid-cols-2 sm:gap-6">
          <dt className="font-medium text-foreground">{row.name}</dt>
          <dd>{row.detail}</dd>
        </div>
      ))}
    </dl>
  );
}
