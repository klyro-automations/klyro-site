import type { Metadata } from "next";
import { EmailLink, LegalList, LegalPage, LegalSection, Strong, TextLink } from "@/components/legal-page";

const description = "The rules for using the Klyro Automations website and its chat.";

export const metadata: Metadata = {
  title: "Terms of Service",
  description,
  alternates: { canonical: "/terms" },
  openGraph: { title: "Terms of Service — Klyro", description, url: "/terms", siteName: "Klyro", type: "website" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="25 December 2026"
      intro="These terms cover your use of klyroautomations.com, including the chat. By using the site you agree to them. If you don’t agree, please don’t use it."
    >
      <LegalSection title="Who we are">
        <p>
          Klyro Automations is the trading name of Alen Antony, so “we” on this page means Alen Antony, trading as
          Klyro Automations.
        </p>
        <p>
          <Strong>Email:</Strong> <EmailLink />
        </p>
      </LegalSection>

      <LegalSection title="What this site is for">
        <p>
          The site explains what we do and lets you ask questions or book a call. Everything on it is general
          information.
        </p>
        <LegalList>
          <li>
            <Strong>Nothing here is a binding offer.</Strong> Prices, timings and features on the site or in the chat
            are a guide.
          </li>
          <li>
            <Strong>Paid work needs its own written agreement.</Strong> It will set out the work, the price, the dates
            and each side’s responsibilities. If it says something different from this page, the agreement applies.
          </li>
          <li>
            <Strong>Example figures are examples.</Strong> Where the site describes a sample build, the numbers show
            how the system is designed. They are not results from a client.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="The chat and the demo page">
        <p>
          The chat and the demo page give automatic answers. They can be wrong, incomplete or out of date, so please check anything
          important with us before you rely on it. They can’t agree a price, a date or a contract for us.
        </p>
        <p>The lettings agency, homes and people on the demo page are made up, and no email is sent from it.</p>
        <p>
          Please don’t type in passwords, bank details, sensitive information or other people’s personal details.
        </p>
      </LegalSection>

      <LegalSection title="Using the site fairly">
        <p>Please don’t:</p>
        <LegalList>
          <li>break the law, or use the site to harm or deceive anyone;</li>
          <li>try to get into parts of the site, server or accounts that aren’t open to you;</li>
          <li>overload the site, the chat or the demo page, or use automated tools to send them messages;</li>
          <li>try to make the chat or the demo page produce harmful or abusive content;</li>
          <li>upload or send viruses or other harmful code.</li>
        </LegalList>
        <p>We may limit or block anyone who does.</p>
      </LegalSection>

      <LegalSection title="Our content">
        <p>
          The words, design and code on this site belong to us or to the people who let us use them. You may read,
          print and share pages for your own business or personal use. Please ask before copying them for anything else.
        </p>
        <p>
          Names such as Slack, HubSpot and Gmail belong to their owners. We mention them because our systems can connect
          to them. It doesn’t mean those companies support or recommend us.
        </p>
      </LegalSection>

      <LegalSection title="Links to other sites">
        <p>
          Our booking page is run by Calendly under its own terms. We aren’t responsible for other companies’ websites.
        </p>
      </LegalSection>

      <LegalSection title="If something goes wrong">
        <p>
          We take care with this site, but it is free to use and we can’t promise that it will always be available or
          free of mistakes.
        </p>
        <p>
          <Strong>Nothing in these terms limits our responsibility</Strong> for death or personal injury caused by our
          negligence, for fraud, or for anything else the law doesn’t allow us to limit. If you are using the site as a
          consumer, your legal rights are not affected.
        </p>
        <p>
          Apart from that, if you use the site for business, we are not responsible for losses caused by relying on the
          general information here or in the chat, or by the site being unavailable. This is about the website only.
          Responsibility for paid work is set out in the written agreement for that work.
        </p>
      </LegalSection>

      <LegalSection title="Privacy">
        <p>
          Our <TextLink href="/privacy">Privacy Policy</TextLink> explains what personal information we collect and how
          we use it.
        </p>
      </LegalSection>

      <LegalSection title="Changes">
        <p>
          We may update these terms. The date at the top shows the latest version, and the version on this page when you
          use the site is the one that applies.
        </p>
      </LegalSection>

      <LegalSection title="Law">
        <p>
          These terms follow the law of England and Wales, and its courts deal with any dispute. If you are a consumer
          living in Scotland or Northern Ireland, you can also use your local courts.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
