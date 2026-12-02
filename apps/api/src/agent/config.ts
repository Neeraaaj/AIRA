import { RECEPTIONIST_PROMPT } from "./prompt.js";
import { env } from "../env.js";

export const agentConfig = {
  name: "AIRA Receptionist (dev)",
  conversation_config: {
    agent: {
      first_message:
          "Hi, this is Aira, {{owner_name}}'s assistant. They can't take the call right now. May I know who's calling and what it's regarding?",
      language: "en",
      prompt: {
        prompt: RECEPTIONIST_PROMPT,
        llm: "claude-haiku-5-5",
        temperature: 0.3,
        tool_ids: env.ELEVENLABS_TOOL_CHECK_CONTACT_ID ? [env.ELEVENLABS_TOOL_CHECK_CONTACT_ID] : [],
        end_call: {
          type: "system",
          name: "end_call",
          description: "",
          response_timeout_secs: 20,
          disable_interruptions: false,
          interruption_mode: "allow",
          force_pre_tool_speech: false,
          pre_tool_speech: "auto",
          assignments: [],
          tool_call_sound: null,
          tool_call_sound_behavior: "auto",
          tool_error_handling_mode: "auto",
          params: {
            system_tool_type: "end_call"
          }
      },
      },
      dynamic_variables: {
        dynamic_variable_placeholders: {
          owner_name: "Neeraj",
        },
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
      max_duration_seconds: 60,
    },
  },
};