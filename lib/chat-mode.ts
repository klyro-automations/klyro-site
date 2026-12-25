/**
 * The one switch for AI in the chat.
 *
 * null = the chat gives its ready-written answers. To let Claude answer, put the date here, for example
 * "24 December 2026". That turns on Claude, the AI wording on the site and the new privacy wording together.
 * Change the date at the top of app/privacy/page.tsx too. ANTHROPIC_API_KEY has to be in Vercel first: without it
 * the privacy page refuses to build, so the old site stays up. The /demo page follows this switch as well.
 */
export const AI_CHAT_SINCE = "23 December 2026" as string | null;

export const AI_CHAT = AI_CHAT_SINCE !== null;

/** Every word on the site that depends on who answers the chat. */
export function chatWording(ai: boolean) {
  return ai
    ? {
        menu: "Ask AI",
        eyebrow: "AI assistant",
        description:
          "Our AI assistant can tell you what we build, how pricing works and which of your jobs could be automated. For a plan and a price, book a free call.",
        name: "Klyro AI",
        status: "AI assistant · can make mistakes",
        greeting:
          "Hi, I'm Klyro's AI assistant. Ask me what we build or how pricing works, or tell me which job takes up most of your team's time.",
        note: "Your messages go to Anthropic, whose AI writes the answers. Please don't share sensitive details.",
        privacy: {
          chat: "The chat is answered by an AI, Claude, made by Anthropic. Your messages go to our website’s server and then to Anthropic, which writes the answer. We don’t save them to a database, and the conversation disappears when you close or refresh the page. Anthropic normally deletes them within 30 days, but can keep them longer if the law requires it or if they break its usage rules. AI can make mistakes, so please check anything important with us.",
          demo: "The lettings demo page works the same way. What you type there goes to our website’s server and then to Anthropic, whose AI sorts it and writes the draft reply. We don’t save it, and no email is sent. Please use made-up details.",
          anthropic: "Answers the website chat and the demo page, and helps us draft emails and organise our work",
          kept: "Not saved by us. Anthropic normally deletes them within 30 days",
        },
      }
    : {
        menu: "Ask us",
        eyebrow: "Quick answers",
        description:
          "Get quick answers on what we build, how pricing works and how to get started. For a plan made for your business, book a free call.",
        name: "Klyro chat",
        status: "Instant answers to common questions",
        greeting:
          "Hi, this is Klyro's quick-answer chat. Ask what we build, how pricing works or how to get started. For anything about your own business, book a free call.",
        note: null,
        privacy: {
          chat: "The chat currently gives ready-written answers. Your messages go to our website’s server so that it can pick one. We don’t save them to a database, and the conversation disappears when you close or refresh the page.",
          demo: "The lettings demo page currently shows ready-written examples. What you type there goes to our website’s server. We don’t save it, and no email is sent. Please use made-up details.",
          anthropic: "AI software that helps us draft emails and organise our work",
          kept: "Not saved by us",
        },
      };
}

export const CHAT = chatWording(AI_CHAT);
