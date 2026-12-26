CREATE TYPE "public"."estado_moeda" AS ENUM('REG', 'BC', 'MBC', 'BELA', 'SOBERBA', 'FDC');--> statement-breakpoint
CREATE TYPE "public"."tipo_album" AS ENUM('album', 'seccao');--> statement-breakpoint
CREATE TYPE "public"."verificacao_moeda" AS ENUM('existe', 'nao_existe', 'por_confirmar');--> statement-breakpoint
CREATE TABLE "album" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"utilizador_id" uuid NOT NULL,
	"nome" text NOT NULL,
	"tipo" "tipo_album" DEFAULT 'album' NOT NULL,
	"ordem" integer NOT NULL,
	CONSTRAINT "album_id_utilizador_unico" UNIQUE("id","utilizador_id")
);
--> statement-breakpoint
CREATE TABLE "moeda" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"utilizador_id" uuid NOT NULL,
	"album_id" uuid,
	"entrou_no_album_em" timestamp with time zone DEFAULT now() NOT NULL,
	"nome" text NOT NULL,
	"pais" text,
	"valor_facial" text,
	"ano_inicio" integer,
	"ano_fim" integer,
	"estado" "estado_moeda",
	"notas" text,
	"foto_frente" text,
	"foto_verso" text,
	"foto_frente_quadrada" text,
	"foto_verso_quadrada" text,
	"catalogo_id" text,
	"verificacao" "verificacao_moeda" DEFAULT 'por_confirmar' NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"alterado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "moeda_anos" CHECK ("moeda"."ano_fim" >= "moeda"."ano_inicio")
);
--> statement-breakpoint
ALTER TABLE "album" ADD CONSTRAINT "album_utilizador_id_user_id_fk" FOREIGN KEY ("utilizador_id") REFERENCES "neon_auth"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moeda" ADD CONSTRAINT "moeda_utilizador_id_user_id_fk" FOREIGN KEY ("utilizador_id") REFERENCES "neon_auth"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "moeda" ADD CONSTRAINT "moeda_album_fk" FOREIGN KEY ("album_id","utilizador_id") REFERENCES "public"."album"("id","utilizador_id") ON DELETE set null ("album_id") ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "album_utilizador_ordem" ON "album" USING btree ("utilizador_id","ordem");--> statement-breakpoint
CREATE INDEX "moeda_utilizador_album" ON "moeda" USING btree ("utilizador_id","album_id","entrou_no_album_em","id");