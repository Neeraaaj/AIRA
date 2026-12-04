// apps/api/src/calls/policy.ts — deterministic, free, 100% reliable, unit-testable

import type { CallSummary } from "@call/shared";

export function shouldNotify(s: CallSummary): boolean {
  if (s.category === "sales") return false;
  if (s.category === "technical" || s.category === "complaint") return true;
  return s.callback_needed || s.urgency !== "low";
}