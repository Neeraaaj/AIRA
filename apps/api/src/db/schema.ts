import { PgTable, uuid, text, timestamp, jsonb, integer, pgTable } from "drizzle-orm/pg-core";

export const calls = pgTable("calls", {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: text("conversation_id").notNull().unique(),
    agentId: text("agent_id").notNull(),
    ownerName: text("owner_name"),
    callerNumber: text("caller_number"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    durationSecs: integer("duration_secs"),
    transcript: jsonb("transcript").notNull(),
    summary: jsonb("summary"),
    status: text("status").notNull().default("received"),
    createdAt: timestamp("created_at", {withTimezone: true}).notNull().defaultNow(), 
});