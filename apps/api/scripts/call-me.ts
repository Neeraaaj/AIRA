import { env } from "../src/env.js";

// Usage: pnpm --filter api agent:call "Neeraj"
const [ownerName = "Neeraj"] = process.argv.slice(2);

const res = await fetch("https://api.elevenlabs.io/v1/convai/twilio/outbound-call", {
  method: "POST",
  headers: {
    "xi-api-key": env.ELEVENLABS_API_KEY,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    agent_id: env.ELEVENLABS_AGENT_ID,
    agent_phone_number_id: env.ELEVENLABS_PHONE_NUMBER_ID,
    to_number: env.MY_MOBILE,
    conversation_initiation_client_data: {
      dynamic_variables: { 
        owner_name: ownerName,
        owner_user_id: env.MY_USER_ID 
      },
    },
  }),
});

if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);

const data = await res.json();
console.log(`📞 Calling ${env.MY_MOBILE} as ${ownerName}'s assistant`);
console.log(`   conversation_id: ${data.conversation_id}`);