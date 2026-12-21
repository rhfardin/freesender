import { checkEmail, DEFAULT_GUARD } from "../src/core/content/guard";
import { renderTemplate } from "../src/core/content/merge";
import { spin } from "../src/core/content/spintax";
import { guessCategory, stripQuoted } from "../src/core/inbound/classify";

const optOutLine = 'Reply "stop" and I won\'t email again';
export const draft = {
  subject: "Your {{company}} workshop",
  body: 'Hi {{first_name|there}},\n\nThanks for joining the workshop. Would you like a copy of the slides for your team at {{company}}?\n\nSam\n\n' + optOutLine,
};

export const examples = {
  ready: draft,
  missing: { ...draft, body: draft.body.replace("the slides", "the {{topic}} slides") },
  misleading: { ...draft, subject: "Re: " + draft.subject },
  footer: { ...draft, body: draft.body.replace(optOutLine, "").trim() },
};

export function preview(subject: string, body: string, firstName: string) {
  const fields = { first_name: firstName, company: "Juniper", sender_name: "Sam" };
  const render = (text: string) => renderTemplate(spin(text, "workshop-1"), fields).text;
  const title = render(subject);
  const message = render(body);
  const checks = checkEmail(title, message, {
    ...DEFAULT_GUARD, isFirstStep: true, noLink: false, optOutLine,
  });
  return { title, message, ...checks };
}

export const replies = {
  optout: "Yes, I saw the slides. Please don’t email me again.",
  quote: 'Yes, please send the slides.\n\nOn Monday Sam wrote:\n> Reply "stop" and I won\'t email again',
  unsure: "I will check with my team tomorrow.",
};

export function readReply(text: string) {
  return { own: stripQuoted(text), category: guessCategory(text) };
}
