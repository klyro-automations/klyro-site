/**
 * The ready-written answers. The chat gives these when no Claude key is set, and as a backup when Claude can't answer.
 * So they must never claim to be AI, or promise something a set answer can't do.
 */
export function setAnswer(text: string): string {
  const q = text.toLowerCase();
  if (/(price|cost|pricing|how much|budget|charge|fee|invest)/.test(q)) {
    return "Investment depends entirely on your scope — the number of channels, integration complexity, and the logic your agents need to handle. We structure it as a build fee plus a monthly infrastructure retainer. The best way to get a precise figure is a free 30-minute discovery call — hit \"Book a free automation audit\" and we'll map it out.";
  }
  if (/(what do you|what does klyro|service|offer|capab|what can you)/.test(q)) {
    return "We build AI systems that run your repeatable work, with a person approving anything that matters — omnichannel communication fleets across WhatsApp, email and web, autonomous scheduling, zero-touch client onboarding, and custom backend infrastructure. Everything integrates with your existing tools. What's the biggest time-drain in your business right now?";
  }
  if (/(start|begin|get going|onboard|next step|how do we|process|how does it work)/.test(q)) {
    return "It starts with a free 30-minute discovery call where we map your most repetitive tasks. From there we build the highest-impact system first — most core deployments are live within two to three weeks. Hit \"Book a free automation audit\" and we'll take it from there.";
  }
  if (/(website|web design|site|landing page)/.test(q)) {
    return "Great question — for our automation clients, we include a professionally designed website at no extra charge as part of the engagement. It's our way of making sure the rest of your digital presence matches the systems we build. Book a free discovery call and we can walk through what that looks like.";
  }
  if (/(property|real estate|lettings|tenant|landlord|estate agent)/.test(q)) {
    return "Property is one of our strongest sectors. We build systems that handle tenant enquiries, automate viewing bookings, qualify leads, and route conversations across WhatsApp, email and web — all integrated with your property management platform. What's taking up most of your team's time right now?";
  }
  if (/(integrate|crm|software|connect|api|tool|platform)/.test(q)) {
    return "In almost all cases, yes. Connecting disparate systems is our core discipline. If your CRM, property management platform or database exposes an API or webhook, we can bridge it. If something has no integration surface, we'll tell you during discovery rather than after you've paid.";
  }
  if (/(hallucin|wrong|mistake|accurate|trust|reliable|safe)/.test(q)) {
    return "We engineer against it rather than hope against it. Our agents are constrained to your own knowledge base, forced through deterministic routing, and stress-tested before launch specifically to provoke failure. The architecture is designed to contain and escalate, never to improvise.";
  }
  if (/(own|ownership|data|leave|cancel|exit)/.test(q)) {
    return "You own the outputs, the workflows and your data at all times. On final payment you receive a perpetual licence. If you later leave the retainer, we package the architecture and hand it over so you can host it internally or appoint another provider.";
  }
  if (/(how long|timeline|time|weeks|days|fast|quick)/.test(q)) {
    return "Most core systems are deployed within two to three weeks. Complex multi-agent ecosystems requiring bespoke database architecture typically take four to six weeks. A precise, committed timeline is issued in your proposal following the discovery call.";
  }
  if (/(analy|my business|help me|save|workflow|automate)/.test(q)) {
    return "Usually the jobs that repeat: answering enquiries, booking appointments, following up leads and matching invoices. The free 30-minute audit call is where we work out which ones fit your business. Hit \"Book a free automation audit\" and we'll map it out.";
  }
  return "This chat gives ready-made answers to common questions, and it may not have one for that. Try asking what we build, how pricing works or how to get started. For anything about your own business, book a free 30-minute call and we'll go through it together.";
}
