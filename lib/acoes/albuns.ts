"use server";

import { and, eq, max } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { exigirUtilizador } from "../auth/sessao";
import { db } from "../db";
import { album } from "../db/schema";
import { texto, uuidValido } from "./validar";

/** Cria um álbum, ou muda o que tiver o id dado. */
export async function guardarAlbum(id: string | null, dados: FormData) {
  const utilizador = await exigirUtilizador();
  const nome = texto(dados, "nome", 60);
  if (!nome) return;
  const tipo = dados.get("tipo") === "seccao" ? "seccao" : "album";

  if (uuidValido(id)) {
    await db.update(album).set({ nome, tipo }).where(and(eq(album.id, id), eq(album.utilizadorId, utilizador.id)));
  } else {
    const [{ ultima }] = await db.select({ ultima: max(album.ordem) }).from(album).where(eq(album.utilizadorId, utilizador.id));
    await db.insert(album).values({ utilizadorId: utilizador.id, nome, tipo, ordem: (ultima ?? 0) + 1 });
  }
  revalidatePath("/", "layout");
}

/** As moedas não são apagadas: a base de dados deixa-as sem álbum. */
export async function apagarAlbum(id: string) {
  const utilizador = await exigirUtilizador();
  if (!uuidValido(id)) return;
  await db.delete(album).where(and(eq(album.id, id), eq(album.utilizadorId, utilizador.id)));
  revalidatePath("/", "layout");
}
