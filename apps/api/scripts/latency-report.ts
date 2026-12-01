import {appendFile} from "node:fs/promises";
import { env } from "../src/env.js";

const [label = "unlabelled", windowArg = "30"] = process.argv.slice(2);
const since = Date.now() / 1000 - Number(windowArg) * 60;

const BASE = "https://api.elevenlabs.io/v1/convai/conversations";
const headers = { "xi-api-key": env.ELEVENLABS_API_KEY };

async function get(url: string) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json();
}

type Metric = { elapsed_time: number };

type Turn = {
  role: "user" | "agent";
  producing_llm?: string | null;
  conversation_turn_metrics?: { metrics?: Record<string, Metric> } | null;
};

function percentile(values: number[], p: number): number {
  if (values.length === 0) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const rank = Math.ceil((p / 100) * sorted.length);
  return sorted[Math.max(rank - 1, 0)];
}

const fmt = (v: number[]) =>
  `${percentile(v, 50).toFixed(2)} / ${percentile(v, 90).toFixed(2)}`;

const list = await get(`${BASE}?agent_id=${env.ELEVENLABS_AGENT_ID}&page_size=20`);
const recent = list.conversations.filter(
  (c: { start_time_unix_secs: number }) => c.start_time_unix_secs >= since,
);

if (recent.length === 0) {
  const newest = list.conversations[0];
  const ago = newest
    ? `${Math.round((Date.now() / 1000 - newest.start_time_unix_secs) / 60)} min ago`
    : "none at all";
  console.error(`No calls in the last ${windowArg} min. Newest call: ${ago}.`);
  process.exit(1);
}

const byModel = new Map<string, { perceived: number[]; llm: number[] }>();

for (const c of recent) {
  const convo = await get(`${BASE}/${c.conversation_id}`);
  for (const turn of convo.transcript as Turn[]) {
    const m = turn.conversation_turn_metrics?.metrics;
    if (turn.role !== "agent" || !m?.convai_llm_service_ttfb) continue;

    const model = turn.producing_llm ?? "unknown";
    if (!byModel.has(model)) byModel.set(model, { perceived: [], llm: [] });
    const bucket = byModel.get(model)!;

    bucket.llm.push(m.convai_llm_service_ttfb.elapsed_time);
    if (m.convai_ttf_audio_since_silence) {
      bucket.perceived.push(m.convai_ttf_audio_since_silence.elapsed_time);
    }
  }
}

if (byModel.size === 0) {
    console.error(`${recent.length} calls found, but no agent turns with metrics.`);
    process.exit(1);
}

let rows = "";
for (const [model, { perceived, llm }] of byModel) {
  rows += `| ${label} (${model}) | ${perceived.length} turns | ${fmt(perceived)} | ${fmt(llm)} | |\n`;
}
console.log(rows);

const logPath = new URL("../../../evals/tuning-log.md", import.meta.url);
await appendFile(logPath, rows);
console.log("Appended to evals/tuning-log.md");