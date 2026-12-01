import { RECEPTIONIST_PROMPT } from "./prompt.js";

export const agentConfig = {
  name: "AIRA Receptionist (dev)",
  conversation_config: {
    agent: {
      first_message:
        "Hi, this is Aira, Neeraj's assistant. He can't take the call right now. May I know who's calling and what it's regarding?",
      language: "en",
      prompt: {
        prompt: RECEPTIONIST_PROMPT,
        llm: "claude-haiku-4-5",
        temperature: 0.3,
      },
    },
    tts: {
      voice_id: process.env.ELEVENLABS_VOICE_ID,
    },
    turn: {
      turn_timeout: 10,
      turn_eagerness: "normal",
      soft_timeout_config: {
        timeout_seconds: 3.0,
        message: "Hmm, one moment.",
        use_llm_generated_message: false,
      },
    },
    conversation: {
      max_duration_seconds: 180,
    },
  },
};