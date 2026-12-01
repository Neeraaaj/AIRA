import { env } from "../src/env.js";

if (!env.ELEVENLABS_AGENT_ID) throw new Error("Set ELEVENLABS_AGENT_ID first");

const res = await fetch(
  `https://api.elevenlabs.io/v1/convai/agents/${env.ELEVENLABS_AGENT_ID}`,
  { headers: { "xi-api-key": env.ELEVENLABS_API_KEY } },
);
if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);

const agent = await res.json();
const { turn, conversation, tts } = agent.conversation_config;
const { prompt: _promptText, ...llmSettings } = agent.conversation_config.agent.prompt;

console.log(JSON.stringify({ llmSettings, turn, conversation, tts }, null, 2));