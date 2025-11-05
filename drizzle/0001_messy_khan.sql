CREATE TABLE "shadcn_documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"content" jsonb NOT NULL,
	"created_by" varchar NOT NULL,
	"visibility" varchar DEFAULT 'private',
	"tags" text[],
	"vector" vector(1536),
	"created_at" timestamp DEFAULT now()
);
