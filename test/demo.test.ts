import { describe, expect, it } from "vitest";
import { examples, preview, readReply, replies } from "../demo/examples";

describe("offline demo", () => {
  it("renders a complete preview and falls back for a missing name", () => {
    const { subject, body } = examples.ready;
    const result = preview(subject, body, "Ari");
    expect(result).toMatchObject({ title: "Your Juniper workshop", blocks: [], warnings: [] });
    expect(result.message).toContain("Hi Ari,");
    expect(preview(subject, body, "").message).toContain("Hi there,");
  });

  it.each([
    ["missing", "unfilled_tag"],
    ["misleading", "fake_reply"],
    ["footer", "no_opt_out"],
  ] as const)("explains the %s example", (key, code) => {
    const { subject, body } = examples[key];
    expect(preview(subject, body, "Ari").blocks.map(b => b.code)).toEqual([code]);
  });

  it("distinguishes a personal opt-out from a quoted footer and an ambiguous reply", () => {
    expect(readReply(replies.optout).category).toBe("do_not_contact");
    expect(readReply(replies.quote)).toEqual({ own: "Yes, please send the slides.", category: "interested" });
    expect(readReply(replies.unsure).category).toBeNull();
  });
});
