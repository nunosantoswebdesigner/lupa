ALTER TABLE "album" ADD COLUMN "pais" text;--> statement-breakpoint
ALTER TABLE "album" ADD COLUMN "numero" integer;--> statement-breakpoint
-- Os álbuns que já existem chamam-se "País N": o país e o número saem do nome.
UPDATE "album" SET "pais" = (regexp_match("nome", '^(.*\S)\s+(\d{1,4})$'))[1], "numero" = (regexp_match("nome", '^(.*\S)\s+(\d{1,4})$'))[2]::integer WHERE "pais" IS NULL AND "nome" ~ '^.*\S\s+\d{1,4}$';
