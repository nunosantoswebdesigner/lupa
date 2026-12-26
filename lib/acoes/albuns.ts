"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { exigirUtilizador } from "../auth/sessao";
import { obterAlbuns } from "../dados";
import { doPais, proximoNumero } from "../dados/albuns";
import { db } from "../db";
import { album } from "../db/schema";
import { criarAlbum } from "./criar-album";
import { texto, uuidValido } from "./validar";

/** Cria um álbum, ou muda o que tiver o id dado. Sem número, leva o seguinte desse país. */
export async function guardarAlbum(id: string | null, dados: FormData) {
  const utilizador = await exigirUtilizador();
  const escrito = texto(dados, "pais", 60);
  if (!escrito) return { erro: "Escreve o país." };

  const outros = (await obterAlbuns()).filter((a) => a.id !== id);
  const pais = doPais(outros, escrito)[0]?.pais ?? escrito;
  const pedido = texto(dados, "numero", 4);
  const numero = pedido ? Number(pedido) : proximoNumero(outros, pais);
  if (!Number.isInteger(numero) || numero < 1) return { erro: "O número tem de ser 1 ou mais." };
  if (doPais(outros, pais).some((a) => a.numero === numero)) return { erro: `Já tens o álbum ${pais} ${numero}.` };

  if (uuidValido(id)) {
    await db
      .update(album)
      .set({ pais, numero, nome: `${pais} ${numero}` })
      .where(and(eq(album.id, id), eq(album.utilizadorId, utilizador.id)));
  } else {
    await criarAlbum(utilizador.id, pais, numero);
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
