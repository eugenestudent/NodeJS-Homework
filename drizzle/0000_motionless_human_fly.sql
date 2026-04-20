CREATE TABLE "shipments" (
	"id" serial PRIMARY KEY NOT NULL,
	"target_warehouse" varchar(255) NOT NULL,
	"ingredients" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
