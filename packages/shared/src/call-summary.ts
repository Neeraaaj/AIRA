import { z } from "zod";

export const CallSummary = z.object({
  caller_name: z.string().nullable().describe("Caller's name as they said it, or null if never given"),
  company: z.string().nullable().describe("Company or organisation, or null"),
  purpose: z.string().describe("One short sentence: why they called"),
  category: z.enum(["delivery", "sales", "job", "personal", "other"]),
  urgency: z.enum(["low", "medium", "high"]).describe(
    "high = caller said urgent or it's time-critical; medium = wants a callback soon; low = everything else, including sales",
  ),
  callback_needed: z.boolean(),
  callback_number: z.string().nullable().describe("Digits only, as the caller said them, or null"),
  notification_text: z.string().max(80).describe("Push notification line, e.g. 'Courier: parcel at the gate'"),
});

export type CallSummary = z.infer<typeof CallSummary>;