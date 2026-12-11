import type { FastifyInstance } from "fastify";
import {and, desc, eq} from "drizzle-orm";
import {z} from "zod";
import {db} from "../db/client.js";
import {calls} from "../db/schema.js";
import { requireAuth } from "../auth/require-auth.js";

export async function callRoutes(app: FastifyInstance){
    app.addHook("preHandler", requireAuth);

    app.get("/calls", async(req) => {
        const rows = await db
            .select({
                id: calls.id,
                createdAt: calls.createdAt,
                durationSecs: calls.durationSecs,
                summary: calls.summary
            })
            .from(calls)
            .where(and(eq(calls.userId, req.userId), eq(calls.status, "summarized")))
            .orderBy(desc(calls.createdAt))
            .limit(50);

            return { calls: rows };
    });

    app.get<{ Params: { id: string } }>("/calls/:id", async (req, reply) => {
    const id = z.string().uuid().safeParse(req.params.id);
    if (!id.success) return reply.code(404).send({ error: "not found" });

    const [row] = await db
      .select({
        id: calls.id,
        createdAt: calls.createdAt,
        durationSecs: calls.durationSecs,
        summary: calls.summary,
        transcript: calls.transcript,
      })
      .from(calls)
      .where(and(eq(calls.id, id.data), eq(calls.userId, req.userId)))
      .limit(1);

    if (!row) return reply.code(404).send({ error: "not found" });
    return { call: row };
  });
}