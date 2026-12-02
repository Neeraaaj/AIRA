CREATE TABLE "calls" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conversation_id" text NOT NULL,
	"agent_id" text NOT NULL,
	"owner_name" text,
	"caller_number" text,
	"started_at" timestamp with time zone,
	"duration_secs" integer,
	"transcript" jsonb NOT NULL,
	"summary" jsonb,
	"status" text DEFAULT 'received' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "calls_conversation_id_unique" UNIQUE("conversation_id")
);
