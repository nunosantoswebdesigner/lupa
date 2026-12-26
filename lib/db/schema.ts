// Ver handoff/docs/dados.md. A página e o lugar no álbum calculam-se, não se guardam.
import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { utilizador } from "./neon-auth";

export const tipoAlbum = pgEnum("tipo_album", ["album", "seccao"]);
export const estadoMoeda = pgEnum("estado_moeda", ["MUITO_MAU", "MAU", "BOM", "MUITO_BOM", "EXCELENTE"]);
export const verificacaoMoeda = pgEnum("verificacao_moeda", ["existe", "nao_existe", "por_confirmar"]);

const momento = (nome: string) => timestamp(nome, { withTimezone: true }).notNull().defaultNow();

export const album = pgTable(
  "album",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    utilizadorId: uuid("utilizador_id")
      .notNull()
      .references(() => utilizador.id),
    nome: text("nome").notNull(),
    pais: text("pais"),
    numero: integer("numero"),
    tipo: tipoAlbum("tipo").notNull().default("album"),
    ordem: integer("ordem").notNull(),
  },
  (t) => [
    unique("album_id_utilizador_unico").on(t.id, t.utilizadorId),
    index("album_utilizador_ordem").on(t.utilizadorId, t.ordem),
  ],
);

export const moeda = pgTable(
  "moeda",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    utilizadorId: uuid("utilizador_id")
      .notNull()
      .references(() => utilizador.id),
    albumId: uuid("album_id"),
    entrouNoAlbumEm: momento("entrou_no_album_em"),
    nome: text("nome").notNull(),
    pais: text("pais"),
    valorFacial: text("valor_facial"),
    anoInicio: integer("ano_inicio"),
    anoFim: integer("ano_fim"),
    estado: estadoMoeda("estado"),
    notas: text("notas"),
    fotoFrente: text("foto_frente"),
    fotoVerso: text("foto_verso"),
    fotoFrenteQuadrada: text("foto_frente_quadrada"),
    fotoVersoQuadrada: text("foto_verso_quadrada"),
    catalogoId: text("catalogo_id"),
    verificacao: verificacaoMoeda("verificacao").notNull().default("por_confirmar"),
    criadoEm: momento("criado_em"),
    alteradoEm: momento("alterado_em").$onUpdate(() => new Date()),
  },
  (t) => [
    // O álbum tem de ser do mesmo utilizador. Na migração, ao apagar o álbum
    // só o album_id fica nulo: SET NULL ("album_id"), que o Drizzle não sabe escrever.
    foreignKey({
      name: "moeda_album_fk",
      columns: [t.albumId, t.utilizadorId],
      foreignColumns: [album.id, album.utilizadorId],
    }).onDelete("set null"),
    check("moeda_anos", sql`${t.anoFim} >= ${t.anoInicio}`),
    index("moeda_utilizador_album").on(t.utilizadorId, t.albumId, t.entrouNoAlbumEm, t.id),
  ],
);
