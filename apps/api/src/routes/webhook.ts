import { createHmac, timingSafeEqual } from "node:crypto";
import type { FastifyBaseLogger, FastifyInstance } from "fastify";
import { eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { calls } from "../db/schema.js";
import { summarizeCall } from "../ai/summarize.js";
import { env } from "../env.js";
import {shouldNotify} from '../calls/policy.js';

const TOLERANCE_SECS = 30 * 60;

function verifySignature(rawBody: string, header: string | undefined): boolean {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=", 2)));
  const { t, v0 } = parts as { t?: string; v0?: string };
  if (!t || !v0) return false;

  if (Math.abs(Date.now() / 1000 - Number(t)) > TOLERANCE_SECS) return false;

  const expected = createHmac("sha256", env.ELEVENLABS_WEBHOOK_SECRET)
    .update(`${t}.${rawBody}`)
    .digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(v0);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function webhookRoutes(app: FastifyInstance) {
  // Inside this plugin only: keep the JSON body as a raw string so we can verify the signature.
  app.addContentTypeParser("application/json", { parseAs: "string" }, (_req, body, done) => {
    done(null, body);
  });

  app.post("/webhooks/elevenlabs", async (req, reply) => {
    const raw = req.body as string;
    const signature = req.headers["elevenlabs-signature"] as string | undefined;

    if (!verifySignature(raw, signature)) {
      return reply.code(401).send({ error: "invalid signature" });
    }

    const event = JSON.parse(raw);
    if (event.type !== "post_call_transcription") {
      return { status: "ignored", type: event.type };
    }

    const d = event.data;
    const vars = d.conversation_initiation_client_data?.dynamic_variables ?? {};

    const inserted = await db
      .insert(calls)
      .values({
        conversationId: d.conversation_id,
        agentId: d.agent_id,
        ownerName: vars.owner_name ?? null,
        callerNumber: vars.system__caller_id ?? null,
        startedAt: d.metadata?.start_time_unix_secs
          ? new Date(d.metadata.start_time_unix_secs * 1000)
          : null,
        durationSecs: d.metadata?.call_duration_secs ?? null,
        transcript: d.transcript,
        userId: vars.owner_user_id ?? null,
      })
      .onConflictDoNothing({ target: calls.conversationId })
      .returning({ id: calls.id });

    if (inserted.length === 0) {
      req.log.info({ conversationId: d.conversation_id }, "duplicate webhook, skipped");
      return { status: "duplicate" };
    }

    void processSummary(d.conversation_id, d.transcript, req.log);
    return { status: "received" };
  });
}

async function processSummary(conversationId: string, transcript: any[], log: FastifyBaseLogger) {
  try {
    const summary = await summarizeCall(transcript);
    await db.update(calls).set({ summary, status: "summarized" }).where(eq(calls.conversationId, conversationId));
    const notify = shouldNotify(summary);
    log.info({ conversationId, notify, category: summary.category }, notify ? "would notify owner" : "silent call");
  } catch (err) {
    await db.update(calls).set({ status: "failed" }).where(eq(calls.conversationId, conversationId));
    log.error({ err, conversationId }, "summary failed");
  }
}