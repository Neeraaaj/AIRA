import { z } from "zod";
import { CallSummary } from "./call-summary";

export const CallListItem = z.object({
  id: z.string().uuid(),
  createdAt: z.string(),
  durationSecs: z.number().nullable(),
  summary: CallSummary,
});
export type CallListItem = z.infer<typeof CallListItem>;

export const CallDetail = CallListItem.extend({
  transcript: z.array(z.object({ role: z.enum(["user", "agent"]), message: z.string().nullable() })),
});
export type CallDetail = z.infer<typeof CallDetail>;

export const CallListResponse = z.object({ calls: z.array(CallListItem) });
export const CallDetailResponse = z.object({ call: CallDetail });