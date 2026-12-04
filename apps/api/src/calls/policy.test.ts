import { describe, expect, it } from "vitest";
import type { CallSummary } from "@call/shared";
import { shouldNotify } from "./policy.js";

const base: CallSummary = {
  caller_name: "Test",
  company: null,
  purpose: "test",
  category: "other",
  urgency: "low",
  callback_needed: false,
  callback_number: null,
  notification_text: "test",
};

describe("shouldNotify", () => {
  it("stays silent for sales, even with a callback request", () => {
    expect(shouldNotify({ ...base, category: "sales", callback_needed: true, urgency: "high" })).toBe(false);
  });

  it("notifies when a callback is requested", () => {
    expect(shouldNotify({ ...base, callback_needed: true })).toBe(true);
  });

  it("notifies for technical issues even at low urgency", () => {
    expect(shouldNotify({ ...base, category: "technical" })).toBe(true);
  });

  it("stays silent for a low-urgency message with no callback", () => {
    expect(shouldNotify(base)).toBe(false);
  });
});