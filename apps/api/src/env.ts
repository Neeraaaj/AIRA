import "dotenv/config";
import { z } from "zod";

const EnvSchema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  ELEVENLABS_API_KEY: z.string().min(1),
  ELEVENLABS_VOICE_ID: z.string().min(1),
  ELEVENLABS_AGENT_ID: z.string().optional(),
  ELEVENLABS_PHONE_NUMBER_ID: z.string().startsWith("phnum_"),
  MY_MOBILE: z.string().regex(/^\+\d{10,15}$/, "Use E.164, e.g. +919876543210"),
  TOOL_SECRET: z.string().min(16),
  ELEVENLABS_TOOL_CHECK_CONTACT_ID: z.string().optional(),
  DATABASE_URL: z.string().url(),
  ANTHROPIC_API_KEY: z.string().startsWith("sk-ant-"),
  ELEVENLABS_WEBHOOK_SECRET: z.string().min(1),
  MY_USER_ID: z.string().uuid(),
  SUPABASE_URL: z.string().url(),
});

export const env = EnvSchema.parse(process.env);