import type { Metadata } from "next";
import {
  EmailLink,
  LegalList,
  LegalPage,
  LegalRows,
  LegalSection,
  Strong,
  TextLink,
} from "@/components/legal-page";
import { AI_CHAT, CHAT } from "@/lib/chat-mode";

// This page is made once, when the site is published. Don't publish "an AI answers the chat" if it can't.
if (AI_CHAT && process.env.VERCEL_ENV === "production" && !process.env.ANTHROPIC_API_KEY) {
  throw new Error("The AI chat is switched on in lib/chat-mode.ts, but ANTHROPIC_API_KEY isn't set in Vercel.");
}

const description =
  "What personal information Klyro Automations collects, why, who else sees it and what you can ask us to do with it.";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { title: "Privacy Policy — Klyro", description, url: "/privacy", siteName: "Klyro", type: "website" },
};

const COLLECTED = [
  {
    when: "You visit the website",
    what: "Your internet (IP) address, the page you asked for, your browser type and the time.",
    why: "To show you the site and keep it safe.",
    reason: "Legitimate interests: running a secure website.",
  },
  {
    when: "You use the chat or the demo page",
    what: "What you type, and your IP address.",
    why: "To answer you, and to limit how much one visitor can use them.",
    reason: "Legitimate interests: answering questions and preventing abuse.",
  },
  {
    when: "You book a call",
    what: "Your name, email address, chosen time and anything you write in the booking form.",
    why: "To hold the call and prepare for it.",
    reason:
      "Legitimate interests: arranging calls people ask for. If you are asking for a quote for yourself: steps before a contract.",
  },
  {
    when: "You email us",
    what: "Your name, email address and what you write.",
    why: "To reply and keep track of the conversation.",
    reason: "Legitimate interests: dealing with enquiries.",
  },
  {
    when: "You become a client",
    what: "Contact details, agreements, invoices and payment records.",
    why: "To do the work and keep our accounts.",
    reason:
      "Our contract with you (or legitimate interests, if you act for a company), and legal duties such as tax records.",
  },
  {
    when: "We contact your business first",
    what: "See the next section.",
    why: "To offer our services.",
    reason: "Legitimate interests: finding business clients.",
  },
];

const COMPANIES = [
  {
    name: <TextLink href="https://vercel.com/legal/privacy-policy">Vercel</TextLink>,
    detail: "Hosts this website, the chat and the demo page",
  },
  {
    name: <TextLink href="https://calendly.com/legal/privacy-notice">Calendly</TextLink>,
    detail: "Takes call bookings",
  },
  {
    name: <TextLink href="https://policies.google.com/privacy">Google</TextLink>,
    detail: "Our business email",
  },
  {
    name: <TextLink href="https://www.apple.com/uk/legal/privacy/">Apple iCloud</TextLink>,
    detail: "Stores our working files, including our list of businesses to contact",
  },
  {
    name: <TextLink href="https://www.anthropic.com/legal/privacy">Anthropic (Claude)</TextLink>,
    detail: CHAT.privacy.anthropic,
  },
];

const KEPT = [
  { name: "Website request records we can open", detail: "One day at most" },
  { name: "What you type in the chat or the demo page", detail: CHAT.privacy.kept },
  { name: "Enquiries and bookings that go no further", detail: "12 months after our last contact" },
  { name: "Details of businesses we contacted first", detail: "12 months after our last contact" },
  {
    name: "“Do not contact” requests",
    detail: "For as long as we contact new businesses, so that we respect them",
  },
  {
    name: "Client invoices and tax records",
    detail: "At least 5 years after the 31 January tax deadline for that year",
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="25 December 2026"
      intro="This page says what personal information Klyro Automations collects, why, who else sees it and what you can ask us to do with it."
    >
      <LegalSection title="Who we are">
        <p>
          Klyro Automations is the trading name of Alen Antony, so “we” on this page means Alen Antony, trading as
          Klyro Automations. We build automations for businesses, and we are responsible for the personal information
          described here.
        </p>
        <p>
          <Strong>Email:</Strong> <EmailLink />
        </p>
      </LegalSection>

      <LegalSection title="What we collect, and why">
        <div className="space-y-4">
          {COLLECTED.map((item) => (
            <div key={item.when} className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="font-medium text-foreground">{item.when}</h3>
              <dl className="mt-3 grid gap-4 text-sm leading-relaxed sm:grid-cols-3 sm:gap-6">
                <div>
                  <dt className="text-muted-2">What we collect</dt>
                  <dd className="mt-1">{item.what}</dd>
                </div>
                <div>
                  <dt className="text-muted-2">Why we use it</dt>
                  <dd className="mt-1">{item.why}</dd>
                </div>
                <div>
                  <dt className="text-muted-2">Legal reason</dt>
                  <dd className="mt-1">{item.reason}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
        <p>
          You don’t have to give us any of this. Without an email address, though, we can’t reply to you or book a
          call.
        </p>
        <p>
          Please don’t put sensitive information, passwords or bank details in the chat, the demo page or the booking form.
        </p>
      </LegalSection>

      <LegalSection title="If we contacted your business first">
        <p>
          We contact some property and lettings businesses that we think we can help. We may hold the business’s name,
          phone number and email address, the name and job title of the person to ask for, and notes of our calls and
          emails. We get these details from the business’s own website and other public web pages.
        </p>
        <p>
          <Strong>You can tell us to stop at any time.</Strong> Reply “no thanks”, tell us on the phone, or email{" "}
          <EmailLink />. We will stop, and keep only enough to make sure we don’t contact you again.
        </p>
      </LegalSection>

      <LegalSection title="The chat and the demo page">
        <p>{CHAT.privacy.chat}</p>
        <p>{CHAT.privacy.demo}</p>
        <p>
          Your IP address is held in the server’s short-term memory to count messages. It is normally cleared within
          about a day.
        </p>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          This website sets no cookies and uses no advertising or visitor-tracking tools. Our booking page is run by
          Calendly, which has its own cookies and{" "}
          <TextLink href="https://calendly.com/legal/privacy-notice">privacy notice</TextLink>.
        </p>
      </LegalSection>

      <LegalSection title="Who else sees it">
        <p>We don’t sell personal information. We use these companies to run Klyro:</p>
        <LegalRows rows={COMPANIES} />
        <p>
          People who work with us on Klyro see only what they need for the job, such as our list of businesses to
          contact.
        </p>
        <p>
          We may also share information if the law requires it, or with an accountant, insurer or legal adviser who
          needs it.
        </p>
      </LegalSection>

      <LegalSection title="Information that leaves the UK">
        <p>
          Some of these companies handle information in the United States. Vercel, Calendly and Google say they are
          certified under the UK Extension to the EU-US Data Privacy Framework, which UK law accepts as protection for
          these transfers. Apple and Anthropic say they rely on standard contractual clauses, which are approved
          contract terms that protect the information. Anthropic also relies on official decisions that a country
          protects information well enough.
        </p>
      </LegalSection>

      <LegalSection title="How long we keep it">
        <LegalRows rows={KEPT} />
      </LegalSection>

      <LegalSection title="Your rights">
        <p>You can ask us to:</p>
        <LegalList>
          <li>give you a copy of the information we hold about you;</li>
          <li>correct it or delete it;</li>
          <li>limit how we use it, or send it to another company, in some cases;</li>
          <li>
            <Strong>stop using it for marketing. We will always do this;</Strong>
          </li>
          <li>
            stop any other use that relies on our legitimate interests. We will stop unless we have a strong reason not
            to.
          </li>
        </LegalList>
        <p>
          Email <EmailLink />. It is free, and we will reply within one month. We don’t make decisions about people by
          computer alone.
        </p>
      </LegalSection>

      <LegalSection title="If you are unhappy">
        <p>
          Please email us first at <EmailLink /> with “Data complaint” in the subject. We will confirm we have received
          it within 30 days, look into it without delay and tell you the result.
        </p>
        <p>
          You can also complain to the UK’s data protection regulator, the ICO, at{" "}
          <TextLink href="https://ico.org.uk/make-a-complaint/">ico.org.uk/make-a-complaint</TextLink>.
        </p>
      </LegalSection>

      <LegalSection title="Information we handle for clients">
        <p>
          When we run an automation for a client, that client decides how its customers’ information is used. We handle
          it only on the client’s instructions, under a written agreement. If you are a customer of one of our clients,
          please contact them first.
        </p>
      </LegalSection>

      <LegalSection title="Changes">
        <p>If we change how we use personal information, we will update this page and the date at the top.</p>
      </LegalSection>
    </LegalPage>
  );
}
