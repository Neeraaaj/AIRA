import { readFile } from "node:fs/promises";
import { summarizeCall } from "../src/ai/summarize.js";
import { CallSummary } from '@call/shared/src/call-summary.js';
import {z} from "zod";

type Expect = Partial<{
  category: string;
  urgency: string;
  callback_needed: boolean;
  callback_number: string | null;
  caller_name: string | null;
  caller_name_includes: string;
}>;
type Case = {
  id: string;
  transcript: { role: "user" | "agent"; message: string }[];
  expect: Expect;
};

const [file = "summary-cases.json"] = process.argv.slice(2);
const casesUrl = new URL(`../../../evals/${file}`, import.meta.url);

const CaseSchema = z
  .object({
    id: z.string(),
    transcript: z.array(z.object({ role: z.enum(["user", "agent"]), message: z.string() })),
    expect: z
      .object({
        category: CallSummary.shape.category.optional(),
        urgency: CallSummary.shape.urgency.optional(),
        callback_needed: z.boolean().optional(),
        callback_number: z.string().nullable().optional(),
        caller_name: z.string().nullable().optional(),
        caller_name_includes: z.string().optional(),
      })
      .strict(),
  })
  .strict();

const cases = z.array(CaseSchema).parse(JSON.parse(await readFile(casesUrl, "utf8")));
console.log(`Running ${cases.length} cases from ${file}\n`);

const digits = (s: string | null | undefined) => (s ? s.replace(/\D/g, "") : null);

let passed = 0;
let total = 0;
const failures: string[] = [];

for (const c of cases) {
  const s = await summarizeCall(c.transcript);
  const e = c.expect;
  const checks: [string, boolean][] = [];

  if (e.category !== undefined) checks.push([`category=${e.category}`, s.category === e.category]);
  if (e.caller_name !== undefined) checks.push([`caller_name=${e.caller_name}`, s.caller_name === e.caller_name]);
  if (e.urgency !== undefined) checks.push([`urgency=${e.urgency}`, s.urgency === e.urgency]);
  if (e.callback_needed !== undefined)
    checks.push([`callback_needed=${e.callback_needed}`, s.callback_needed === e.callback_needed]);
  if (e.callback_number !== undefined)
    checks.push([`callback_number=${e.callback_number}`, digits(s.callback_number) === digits(e.callback_number)]);
  if (e.caller_name_includes)
    checks.push([
      `name~${e.caller_name_includes}`,
      (s.caller_name ?? "").toLowerCase().includes(e.caller_name_includes.toLowerCase()),
    ]);

  for (const [label, ok] of checks) {
    total++;
    if (ok) passed++;
    else failures.push(`${c.id}: expected ${label}, got ${JSON.stringify(s)}`);
  }
  console.log(`${checks.every(([, ok]) => ok) ? "✅" : "❌"} ${c.id}`);
}

const score = passed / total;
console.log(`\n${passed}/${total} checks passed (${(score * 100).toFixed(0)}%)`);
failures.forEach((f) => console.log("  - " + f));
process.exit(score >= 0.9 ? 0 : 1);