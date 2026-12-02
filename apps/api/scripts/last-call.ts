import { env } from "../src/env.js";

const BASE = "https://api.elevenlabs.io/v1/convai/conversations";
const headers = { "xi-api-key": env.ELEVENLABS_API_KEY };

async function get(url: string) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json();
}

const list = await get(`${BASE}?agent_id=${env.ELEVENLABS_AGENT_ID}&page_size=1`);
const latest = list.conversations[0];
if (!latest) throw new Error("No conversations yet. Run a test call first.");

const convo = await get(`${BASE}/${latest.conversation_id}`);

for (const turn of convo.transcript) {
  const tools = turn.tool_calls?.length ? ` [TOOL CALL: ${turn.tool_calls.map((t: any) => t.tool_name).join(", ")}]` : "";
  const flag = turn.interrupted ? " [INTERRUPTED]" : "";
  console.log(`[${turn.time_in_call_secs}s] ${turn.role}${flag}${tools}: ${turn.message ?? "(tool/no text)"}`);
  console.log(`[${turn.time_in_call_secs}s] ${turn.role}${flag}: ${turn.message ?? "(tool/no text)"}`);
  if (turn.conversation_turn_metrics) {
    console.log("   metrics:", JSON.stringify(turn.conversation_turn_metrics));
  }
}