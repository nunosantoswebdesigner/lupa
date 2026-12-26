ALTER TABLE "moeda" ALTER COLUMN "estado" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."estado_moeda";--> statement-breakpoint
CREATE TYPE "public"."estado_moeda" AS ENUM('MUITO_MAU', 'MAU', 'BOM', 'MUITO_BOM', 'EXCELENTE');--> statement-breakpoint
ALTER TABLE "moeda" ALTER COLUMN "estado" SET DATA TYPE "public"."estado_moeda" USING "estado"::"public"."estado_moeda";