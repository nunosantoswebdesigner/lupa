"use server";

import { and, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { exigirUtilizador } from "../auth/sessao";
import { obterAlbuns, obterMoedas } from "../dados";
import { posicaoNoAlbum } from "../dados/posicao";
import { ESTADOS, type Estado } from "../dados/tipos";
import { db } from "../db";
import { album, moeda } from "../db/schema";
import { apagarFotos, guardarFoto } from "../fotos";
import { anos, texto, uuidValido } from "./validar";

async function lerCampos(dados: FormData, utilizadorId: string) {
  const pais = texto(dados, "pais", 80);
  const valorFacial = texto(dados, "valorFacial", 80);
  const estado = texto(dados, "estado") as Estado | null;
  const pedido = dados.get("album");
  let albumId: string | null = null;
  if (uuidValido(pedido)) {
    const [dono] = await db.select({ id: album.id }).from(album).where(and(eq(album.id, pedido), eq(album.utilizadorId, utilizadorId)));
    albumId = dono?.id ?? null;
  }
  return {
    nome: texto(dados, "nome") ?? ([valorFacial, pais].filter(Boolean).join(", ") || "Moeda sem nome"),
    pais,
    valorFacial,
    ...anos(texto(dados, "ano", 20)),
    estado: estado && ESTADOS.includes(estado) ? estado : null,
    notas: texto(dados, "notas", 2000),
    albumId,
  };
}

/** Guarda as fotos enviadas e devolve as colunas a mudar. */
async function lerFotos(dados: FormData, utilizadorId: string, moedaId: string) {
  const colunas: Partial<typeof moeda.$inferInsert> = {};
  for (const lado of ["frente", "verso"] as const) {
    const ficheiro = dados.get(lado);
    if (!(ficheiro instanceof File) || ficheiro.size === 0) continue;
    const chaves = await guardarFoto(utilizadorId, moedaId, lado, ficheiro);
    if (lado === "frente") Object.assign(colunas, { fotoFrente: chaves.original, fotoFrenteQuadrada: chaves.quadrada });
    else Object.assign(colunas, { fotoVerso: chaves.original, fotoVersoQuadrada: chaves.quadrada });
  }
  return colunas;
}

const chavesDe = (m: typeof moeda.$inferSelect) => [m.fotoFrente, m.fotoFrenteQuadrada, m.fotoVerso, m.fotoVersoQuadrada];

export async function criarMoeda(dados: FormData) {
  const utilizador = await exigirUtilizador();
  const id = randomUUID();
  let guardadas: (string | null)[] = [];
  const temFoto = ["frente", "verso"].some((lado) => {
    const f = dados.get(lado);
    return f instanceof File && f.size > 0;
  });
  if (!temFoto && !["nome", "pais", "valorFacial", "ano"].some((campo) => texto(dados, campo))) {
    return { erro: "Junta uma foto ou preenche o nome, o país, o valor ou o ano." } as const;
  }
  try {
    const fotos = await lerFotos(dados, utilizador.id, id);
    guardadas = [fotos.fotoFrente, fotos.fotoFrenteQuadrada, fotos.fotoVerso, fotos.fotoVersoQuadrada].map((c) => c ?? null);
    await db.insert(moeda).values({ ...(await lerCampos(dados, utilizador.id)), ...fotos, id, utilizadorId: utilizador.id });
  } catch (erro) {
    console.error(erro);
    await apagarFotos(guardadas);
    return { erro: "Não foi possível guardar a moeda. Tenta outra vez." } as const;
  }
  revalidatePath("/", "layout");

  const [moedas, albuns] = await Promise.all([obterMoedas(), obterAlbuns()]);
  const nova = moedas.find((m) => m.id === id)!;
  const posicao = posicaoNoAlbum(moedas, nova);
  return {
    id,
    album: albuns.find((a) => a.id === nova.albumId)?.nome ?? null,
    posicao,
  } as const;
}

export async function atualizarMoeda(id: string, dados: FormData) {
  const utilizador = await exigirUtilizador();
  if (!uuidValido(id)) return { erro: "Moeda não encontrada." };
  const dela = and(eq(moeda.id, id), eq(moeda.utilizadorId, utilizador.id));
  const [atual] = await db.select().from(moeda).where(dela);
  if (!atual) return { erro: "Moeda não encontrada." };

  try {
    const campos = await lerCampos(dados, utilizador.id);
    const fotos = await lerFotos(dados, utilizador.id, id);
    await db
      .update(moeda)
      // Mudar de álbum manda a moeda para o fim do novo.
      .set({ ...campos, ...fotos, ...(campos.albumId !== atual.albumId && { entrouNoAlbumEm: new Date() }), alteradoEm: new Date() })
      .where(dela);
    await apagarFotos([
      ...(fotos.fotoFrente ? [atual.fotoFrente, atual.fotoFrenteQuadrada] : []),
      ...(fotos.fotoVerso ? [atual.fotoVerso, atual.fotoVersoQuadrada] : []),
    ]);
  } catch (erro) {
    console.error(erro);
    return { erro: "Não foi possível guardar as alterações. Tenta outra vez." };
  }
  revalidatePath("/", "layout");
  redirect(`/colecao/${id}`);
}

export async function apagarMoeda(id: string) {
  const utilizador = await exigirUtilizador();
  if (uuidValido(id)) {
    const [apagada] = await db.delete(moeda).where(and(eq(moeda.id, id), eq(moeda.utilizadorId, utilizador.id))).returning();
    if (apagada) await apagarFotos(chavesDe(apagada));
  }
  revalidatePath("/", "layout");
  redirect("/colecao");
}
