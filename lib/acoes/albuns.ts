"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { exigirUtilizador } from "../auth/sessao";
import { obterAlbuns } from "../dados";
import { chavePais, doPais, proximoNumero } from "../dados/albuns";
import { db } from "../db";
import { album } from "../db/schema";
import { criarAlbum } from "./criar-album";
import { texto, uuidValido } from "./validar";

/** Cria um álbum, ou muda o que tiver o id dado. Sem nome próprio, chama-se pelo país e pelo número. */
export async function guardarAlbum(id: string | null, dados: FormData) {
  const utilizador = await exigirUtilizador();
  const escrito = texto(dados, "pais", 60);
  if (!escrito) return { erro: "Escreve o país." };

  const outros = (await obterAlbuns()).filter((a) => a.id !== id);
  const pais = doPais(outros, escrito)[0]?.pais ?? escrito;
  const proprio = texto(dados, "nome", 60);

  let numero: number | null = null;
  if (proprio) {
    // "Portugal 2" como nome próprio chocaria com os álbuns numerados.
    const chave = chavePais(proprio);
    if (chave.startsWith(`${chavePais(pais)} `) && /^\d+$/.test(chave.slice(chavePais(pais).length + 1))) {
      return { erro: "Para um álbum numerado, deixa o nome vazio e usa o número." };
    }
  } else {
    const pedido = texto(dados, "numero", 4);
    numero = pedido ? Number(pedido) : proximoNumero(outros, pais);
    if (!Number.isInteger(numero) || numero < 1) return { erro: "O número tem de ser 1 ou mais." };
  }

  const nome = proprio ?? `${pais} ${numero}`;
  if (outros.some((a) => chavePais(a.nome) === chavePais(nome) || (numero !== null && a.numero === numero && a.pais && chavePais(a.pais) === chavePais(pais)))) {
    return { erro: `Já tens o álbum ${nome}.` };
  }

  if (uuidValido(id)) {
    await db
      .update(album)
      .set({ pais, numero, nome })
      .where(and(eq(album.id, id), eq(album.utilizadorId, utilizador.id)));
  } else {
    await criarAlbum(utilizador.id, pais, numero, nome);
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
