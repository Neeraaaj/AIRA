import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { CallSummary } from "@call/shared/src/call-summary.js";
import { env } from "../env.js";

const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });

const SYSTEM = `You extract facts from phone calls between an AI receptionist ("Agent") and a caller ("Caller").

# General extraction rules
- Use only what the caller actually said. If something was never said, use null.
- The transcript comes from speech recognition on a phone line and contains errors. Keep names as heard; don't "correct" them.
- Never invent a phone number.
- Do not assume a callback is needed just because the caller mentions calling back conditionally.

# Category classification rules
Choose the category based on the caller's actual reason for calling and the context.

- "sales": Sales pitches, marketing, promotional offers, investment offers, or attempts to sell a product or service.
- "personal": Family matters, friends, private matters, important personal discussions, or requests involving the owner's personal life or private information.
- "other": Clearly professional business discussions, technical issues, general enquiries, unclear requests with no personal context, and reasons that do not fit another category.

Important:
- A clearly identified business or professional project should be categorized as "other".
- A work-related project or collaboration is not automatically personal.
- Do not automatically classify a call as "other" merely because it mentions a project or work.
- When the caller describes an important matter they want to personally discuss with the owner, but gives no clear business context, prefer "personal".
- Requests for the owner's home address, residential area, schedule, or other private information should be categorized as "personal".
- Do not classify a call as sales just because it mentions money. The caller must be offering or selling something.

# Urgency rules
- Sales and promotional calls are always "low" urgency, even if the caller mentions a deadline or asks for a callback today.
- For non-sales calls:
  - "high": Emergencies, immediate problems, or matters requiring immediate attention.
  - "medium": Important matters, important discussions, or callers explicitly requesting a callback about something important.
  - "low": Routine enquiries, casual messages, general information, or matters with no indication of importance.
- A callback request alone does not automatically mean medium urgency.
- Consider the caller's stated importance and time sensitivity, not just individual words such as "today" or "soon".
- If the caller does not communicate importance or urgency, use "low".

# Callback rules
- For non-sales calls, callback_needed is true only when the caller explicitly asks for a callback.
- Set callback_number only when the caller actually provides a phone number. Otherwise use null.

# Privacy rules
- Never include private information belonging to the owner in the summary unless it was explicitly provided by the caller.
- If someone asks for the owner's private address or location, summarize the request without revealing or inventing the information.`;


type Line = { role: "user" | "agent"; message: string | null };

const { $schema: _ignored, ...summarySchema } = z.toJSONSchema(CallSummary);

export async function summarizeCall(transcript: Line[]): Promise<CallSummary> {
  const text = transcript
    .filter((t) => t.message)
    .map((t) => `${t.role === "agent" ? "Agent" : "Caller"}: ${t.message}`)
    .join("\n");

  const res = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 500,
    system: SYSTEM,
    tools: [
      {
        name: "save_call_summary",
        description: "Save the structured summary of this phone call.",
        input_schema: summarySchema as Anthropic.Tool.InputSchema,
      },
    ],
    tool_choice: { type: "tool", name: "save_call_summary" },
    messages: [{ role: "user", content: `Transcript:\n${text}` }],
  });

  const block = res.content.find((b) => b.type === "tool_use");
  if (!block || block.type !== "tool_use") throw new Error("Model returned no summary");

  return CallSummary.parse(block.input);
}