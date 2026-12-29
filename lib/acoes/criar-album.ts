import "server-only";

import { eq, max } from "drizzle-orm";

import { db } from "../db";
import { album } from "../db/schema";

/** Só para ações que já confirmaram o utilizador. */
export async function criarAlbum(utilizadorId: string, pais: string, numero: number | null, nome = `${pais} ${numero}`) {
  const [{ ultima }] = await db.select({ ultima: max(album.ordem) }).from(album).where(eq(album.utilizadorId, utilizadorId));
  const [novo] = await db
    .insert(album)
    .values({ utilizadorId, pais, numero, nome, ordem: (ultima ?? 0) + 1 })
    .returning({ id: album.id });
  return novo.id;
}

export async function nomeDoAlbum(id: string) {
  const [a] = await db.select({ nome: album.nome }).from(album).where(eq(album.id, id));
  return a?.nome ?? null;
}
