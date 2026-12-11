ALTER TABLE "calls" ADD COLUMN "user_id" uuid;--> statement-breakpoint
CREATE INDEX "calls_user_created_idx" ON "calls" USING btree ("user_id","created_at");