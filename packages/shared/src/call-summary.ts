import { z } from "zod";

export const CallSummary = z.object({
  caller_name: z.string().nullable().describe(
  "Caller's name in English letters (romanize other scripts, e.g. अमोल → Amol), or null if never given",
  ),
  company: z.string().nullable().describe("Company or organisation, or null"),
  purpose: z.string().describe("One short sentence: why they called"),
  category: z.enum(["delivery", "sales", "job", "personal", "other", "technical", "complaint"])
  .describe(
    "delivery = couriers, food or parcel drop-offs. " +
    "sales = the caller is offering or selling something (promotion, loan, investment, product), even if they sound friendly. " +
    "job = recruitment or a job offer for the owner. " +
    "personal = family, friends, or someone the owner knows personally. " +
    "technical = the caller reports something that is broken or not working and needs fixing (website down, app error, service outage). " +
    "complaint = the caller is unhappy with a service, bill or past interaction and wants it resolved, but nothing is currently broken. " +
    "other = wrong numbers, enquiries, unclear purpose, or suspicious requests. " +
    "If more than one fits, pick the first match in this order: technical, complaint, delivery, job, personal, sales, other.",
  ),
  urgency: z.enum(["low", "medium", "high"]).describe(
    "high = caller said urgent or it's time-critical; medium = wants a callback soon; low = everything else, including sales",
  ),
  callback_needed: z.boolean().describe(
  "True if the caller asked to be called back, even conditionally. A fact about the call, not a recommendation.",
  ),
  callback_number: z.string().nullable().describe("Digits only, as the caller said them, or null"),
  notification_text: z.string().max(80).describe("Push notification line, e.g. 'Courier: parcel at the gate'"),
});

export type CallSummary = z.infer<typeof CallSummary>;