import { examples, preview, readReply, replies } from "./examples";

const el = (id: string) => document.getElementById(id)!;
const text = (id: string, value: string) => { el(id).textContent = value; };
const subject = el("subject") as HTMLInputElement;
const body = el("body") as HTMLTextAreaElement;
const blank = el("blank") as HTMLInputElement;
const reply = el("reply") as HTMLTextAreaElement;
const scenario = el("scenario") as HTMLSelectElement;
const example = el("example") as HTMLSelectElement;
let reading = false;

function report(state: string, label: string, lines: string[]) {
  const status = el("status");
  status.className = state;
  status.textContent = label;
  text("detail", lines.join("\n"));
}

function render() {
  if (reading) {
    const { own, category } = readReply(reply.value);
    text("caption", "Reply analysis");
    text("recipient", "From Ari · Juniper");
    text("headline", "Text used for classification");
    text("message", own || "No new message text found.");
    const stop = category === "do_not_contact";
    report(stop ? "blocked" : "neutral",
      category ? category.replaceAll("_", " ") : "Needs review",
      [stop ? "The reply asks to stop. FreeSender would suppress this address."
        : category ? "The rules found a likely intent. Check the original reply before acting."
        : "No rule matched. Read the message before deciding what to do."]);
    text("scope", "This uses the built-in text rules. Automated replies, delivery reports and optional AI sorting are outside this demo.");
  } else {
    const result = preview(subject.value, body.value, blank.checked ? "" : "Ari");
    text("caption", "Recipient preview");
    text("recipient", blank.checked ? "To Juniper · First name missing" : "To Ari · Juniper");
    text("headline", result.title || "(Empty subject)");
    text("message", result.message || "(Empty message)");
    const issues = [...result.blocks, ...result.warnings];
    if (issues.length) {
      const blocked = result.blocks.length > 0;
      report(blocked ? "blocked" : "neutral", blocked ? "Blocked" : "Review wording",
        issues.map(issue => issue.message));
    } else {
      report("ok", "Content checks passed", ["Try removing the last line to see what blocks this draft."]);
    }
    text("scope", "These are the default first-email content checks. A real campaign also checks the inbox, recipients and approval settings.");
  }
}

function loadDraft() {
  const item = examples[scenario.value as keyof typeof examples];
  subject.value = item.subject;
  body.value = item.body;
  render();
}
function loadReply() {
  reply.value = replies[example.value as keyof typeof replies];
  render();
}

function mode(inbound: boolean) {
  reading = inbound;
  el("compose").setAttribute("aria-pressed", String(!reading));
  el("inbound").setAttribute("aria-pressed", String(reading));
  el("outgoing").hidden = reading;
  el("incoming").hidden = !reading;
  render();
}

function reset() {
  blank.checked = false;
  scenario.selectedIndex = example.selectedIndex = 0;
  loadDraft();
  loadReply();
}
el("compose").onclick = () => mode(false);
el("inbound").onclick = () => mode(true);
el("reset").onclick = reset;
scenario.onchange = loadDraft;
example.onchange = loadReply;
for (const field of [subject, body, blank, reply]) field.oninput = render;
reset();
