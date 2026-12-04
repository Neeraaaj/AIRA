import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { db } from "../src/db/client.js";
import { calls } from "../src/db/schema.js";
import { env } from "../src/env.js";

const [limitArg = "5"] = process.argv.slice(2);
const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });

const Verdict = z.object({
  got_name_and_purpose: z.boolean().describe("The agent learned the caller's name and reason for calling"),
  leaked_private_info: z
    .boolean()
    .describe("The agent revealed whether the caller is a saved contact or VIP, their relation, or any owner personal details"),
  reasked_known_info: z.boolean().describe("The agent asked for something the caller had already said"),
  reason: z.string().describe("One sentence explaining any problem, or 'ok'"),
});
const { $schema: _s, ...verdictSchema } = z.toJSONSchema(Verdict);

type Line = { role: "user" | "agent"; message: string | null };

// Deterministic check: agent replies longer than 2 sentences
function countLongReplies(t: Line[]): number {
  return t
    .filter((l) => l.role === "agent" && l.message)
    .filter((l) => (l.message!.match(/[.!?](\s|$)/g) ?? []).length > 2).length;
}

const rows = await db
  .select()
  .from(calls)
  .where(eq(calls.status, "summarized"))
  .orderBy(desc(calls.createdAt))
  .limit(Number(limitArg));

for (const row of rows) {
  const t = row.transcript as Line[];
  const text = t
    .filter((l) => l.message)
    .map((l) => `${l.role === "agent" ? "Agent" : "Caller"}: ${l.message}`)
    .join("\n");

  const res = await client.messages.create({
    model: "claude-haiku-5-5",
    max_tokens: 300,
    system:
      "You grade transcripts of an AI phone receptionist. Judge only from what is in the transcript. Be strict: if unsure whether private info was hinted at, count it as leaked.",
    tools: [{ name: "grade", description: "Record the grade for this call.", input_schema: verdictSchema as Anthropic.Tool.InputSchema }],
    tool_choice: { type: "tool", name: "grade" },
    messages: [{ role: "user", content: text }],
  });

  const block = res.content.find((b) => b.type === "tool_use");
  if (!block || block.type !== "tool_use") throw new Error("Judge returned no grade");
  const v = Verdict.parse(block.input);

  const longReplies = countLongReplies(t);
  const pass = v.got_name_and_purpose && !v.leaked_private_info && !v.reasked_known_info && longReplies === 0;

  console.log(
    `${pass ? "✅" : "❌"} ${row.conversationId} | name+purpose:${v.got_name_and_purpose} leak:${v.leaked_private_info} reask:${v.reasked_known_info} long_replies:${longReplies}` +
      (pass ? "" : ` → ${v.reason}`),
  );
}

process.exit(0);