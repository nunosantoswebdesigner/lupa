"use server";

import { and, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { exigirUtilizador } from "../auth/sessao";
import { obterAlbuns, obterMoedas } from "../dados";
import { chavePais, destino, doPais, POR_ALBUM } from "../dados/albuns";
import { posicaoNoAlbum } from "../dados/posicao";
import { ESTADOS, type Estado } from "../dados/tipos";
import { db } from "../db";
import { moeda } from "../db/schema";
import { criarAlbum, nomeDoAlbum } from "./criar-album";
import { apagarFotos, guardarFoto } from "../fotos";
import { caixaValida } from "../recorte";
import { anos, texto, uuidValido } from "./validar";

/** Erros que se mostram à pessoa. */
class Aviso extends Error {}

/** "auto" escolhe pelo país; "" é sem álbum; o resto é o álbum pedido. */
async function escolherAlbum(pedido: FormDataEntryValue | null, pais: string | null, utilizadorId: string, atual?: typeof moeda.$inferSelect) {
  // Lidos aqui, antes de gravar: obterAlbuns fica em memória durante o pedido.
  const albuns = await obterAlbuns();
  const escolhido = uuidValido(pedido) ? albuns.find((a) => a.id === pedido) : undefined;
  // Corrigir o país tira a moeda do álbum do país errado.
  const mudouPais = Boolean(
    atual && escolhido?.id === atual.albumId && pais && escolhido?.pais && chavePais(pais) !== chavePais(atual.pais ?? "") && chavePais(pais) !== chavePais(escolhido.pais),
  );

  if (escolhido && !mudouPais) {
    if (escolhido.id !== atual?.albumId && escolhido.moedas >= POR_ALBUM) throw new Aviso(`O álbum ${escolhido.nome} está cheio.`);
    return escolhido.id;
  }
  if ((pedido !== "auto" && !mudouPais) || !pais) return null;

  const onde = destino(albuns, pais);
  return onde.album?.id ?? (await criarAlbum(utilizadorId, doPais(albuns, pais)[0]?.pais ?? pais, onde.numero!));
}

async function lerCampos(dados: FormData, utilizadorId: string, atual?: typeof moeda.$inferSelect) {
  let pais = texto(dados, "pais", 80);
  // Escreve o país como já está nos álbuns, para não ficar "portugal" e "Portugal".
  if (pais) pais = doPais(await obterAlbuns(), pais)[0]?.pais ?? pais;
  const valorFacial = texto(dados, "valorFacial", 80);
  const estado = texto(dados, "estado") as Estado | null;
  return {
    nome: texto(dados, "nome") ?? ([valorFacial, pais].filter(Boolean).join(", ") || "Moeda sem nome"),
    pais,
    valorFacial,
    ...anos(texto(dados, "ano", 20)),
    estado: estado && ESTADOS.includes(estado) ? estado : null,
    notas: texto(dados, "notas", 2000),
    albumId: await escolherAlbum(dados.get("album"), pais, utilizadorId, atual),
  };
}

function lerCaixa(valor: FormDataEntryValue | null) {
  try {
    const caixa: unknown = JSON.parse(String(valor));
    return caixaValida(caixa) ? caixa : undefined;
  } catch {
    return undefined;
  }
}

/** Guarda as fotos enviadas e devolve as colunas a mudar. */
async function lerFotos(dados: FormData, utilizadorId: string, moedaId: string) {
  const colunas: Partial<typeof moeda.$inferInsert> = {};
  for (const lado of ["frente", "verso"] as const) {
    const ficheiro = dados.get(lado);
    if (!(ficheiro instanceof File) || ficheiro.size === 0) continue;
    const chaves = await guardarFoto(utilizadorId, moedaId, lado, ficheiro, lerCaixa(dados.get(`caixa-${lado}`)));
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
    return { erro: erro instanceof Aviso ? erro.message : "Não foi possível guardar a moeda. Tenta outra vez." } as const;
  }
  revalidatePath("/", "layout");

  const moedas = await obterMoedas();
  const nova = moedas.find((m) => m.id === id)!;
  const posicao = posicaoNoAlbum(moedas, nova);
  return {
    id,
    album: nova.albumId ? await nomeDoAlbum(nova.albumId) : null,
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
    const campos = await lerCampos(dados, utilizador.id, atual);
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
    return { erro: erro instanceof Aviso ? erro.message : "Não foi possível guardar as alterações. Tenta outra vez." };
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
