import { MotionConfig } from "framer-motion";
import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { LettingsDemo } from "@/components/lettings-demo";
import { Navbar } from "@/components/navbar";
import { ThemeSection } from "@/components/ui/theme-section";
import { AGENCY } from "@/lib/demo-agency";

export const metadata: Metadata = {
  title: "Lettings assistant demo",
  description: "Pick a tenant's email, or write one, and see the reply our assistant drafts for a lettings team to check.",
  robots: { index: false, follow: false }, // for people we send the link to, not for search engines
};

export default function DemoPage() {
  return (
    <MotionConfig reducedMotion="user">
      <Navbar />
      <main className="container pb-24 pt-28 md:pt-36">
        <div className="mx-auto max-w-6xl">
          <h1 className="max-w-3xl font-heading text-3xl font-semibold leading-[1.1] tracking-tight text-balance sm:text-5xl">
            A tenant emails at 9:47pm. Watch the reply get written.
          </h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted sm:text-lg">
            Pick an email or write your own. The assistant drafts a reply for the team to check, or passes the email to a
            person. Nothing here is ever sent.
          </p>

          <LettingsDemo />

          <section className="mt-16 grid gap-8 lg:mt-24 lg:grid-cols-[20rem_1fr] lg:gap-12">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight">What it was told</h2>
              <p className="mt-3 leading-relaxed text-muted">
                This is all the assistant knows about {AGENCY.name}. Ask it anything else and it says the team will
                check. For your agency, you write this list.
              </p>
            </div>
            <dl className="divide-y divide-border border-y border-border">
              {AGENCY.facts.map((fact) => (
                <div key={fact.label} className="grid gap-1 py-3.5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                  <dt className="text-sm font-medium text-foreground">{fact.label}</dt>
                  <dd className="text-sm leading-relaxed text-muted">{fact.detail}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </main>
      <ThemeSection tone="light">
        <Footer />
      </ThemeSection>
    </MotionConfig>
  );
}
