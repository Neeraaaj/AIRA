import { env } from "../src/env.js";
import { agentConfig } from "../src/agent/config.js";

const BASE = "https://api.elevenlabs.io/v1/convai/agents";

async function elevenlabs(path: string, method: "POST" | "PATCH", body: unknown) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "xi-api-key": env.ELEVENLABS_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`${method} ${path} → ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

if (env.ELEVENLABS_AGENT_ID) {
  await elevenlabs(`/${env.ELEVENLABS_AGENT_ID}`, "PATCH", agentConfig);
  console.log(`Updated agent ${env.ELEVENLABS_AGENT_ID}`);
} else {
  const { agent_id } = await elevenlabs("/create", "POST", agentConfig);
  console.log(`Created agent ${agent_id} → add ELEVENLABS_AGENT_ID=${agent_id} to .env`);
}