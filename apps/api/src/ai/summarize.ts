import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { CallSummary } from "@call/shared";
import { env } from "../env.js";

const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });

const SYSTEM = `You extract facts from phone calls between an AI receptionist ("Agent") and a caller ("Caller").
- Use only what the caller actually said. If something was never said, use null.
- The transcript comes from speech recognition on a phone line and contains errors. Keep names as heard; don't "correct" them.
- Never invent a phone number.`;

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