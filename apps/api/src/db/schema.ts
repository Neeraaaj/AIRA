import { uuid, text, timestamp, jsonb, integer, pgTable, index } from "drizzle-orm/pg-core";
import type { CallSummary } from "@call/shared";
export const calls = pgTable("calls", 
    {
        id: uuid("id").primaryKey().defaultRandom(),
        conversationId: text("conversation_id").notNull().unique(),
        agentId: text("agent_id").notNull(),
        ownerName: text("owner_name"),
        callerNumber: text("caller_number"),
        startedAt: timestamp("started_at", { withTimezone: true }),
        durationSecs: integer("duration_secs"),
        transcript: jsonb("transcript").notNull(),
        userId: uuid("user_id"),
        summary: jsonb("summary").$type<CallSummary>(),
        // summary: jsonb("summary"),
        status: text("status").notNull().default("received"),
        createdAt: timestamp("created_at", {withTimezone: true}).notNull().defaultNow(), 
    },
    (t) => [index("calls_user_created_idx").on(t.userId, t.createdAt)],
);