/**
 * Camada de dados. As páginas só falam com estas funções.
 * Todas as leituras são filtradas pelo utilizador da sessão.
 */
import "server-only";

import { asc, count, desc, eq } from "drizzle-orm";
import { cache } from "react";

import { exigirUtilizador } from "../auth/sessao";
import { db } from "../db";
import { album, moeda } from "../db/schema";
import type { Album, Moeda } from "./tipos";

export const obterUtilizador = exigirUtilizador;

export const obterMoedas = cache(async (): Promise<Moeda[]> => {
  const { id } = await exigirUtilizador();
  const linhas = await db.select().from(moeda).where(eq(moeda.utilizadorId, id)).orderBy(desc(moeda.criadoEm), asc(moeda.id));

  return linhas.map((m) => {
    // As fotos só se leem pela rota autenticada. A versão muda quando a moeda muda.
    const foto = (lado: "frente" | "verso") => `/fotos/${m.id}/${lado}?v=${m.alteradoEm.getTime()}`;
    return {
      id: m.id,
      albumId: m.albumId,
      nome: m.nome,
      pais: m.pais,
      valorFacial: m.valorFacial,
      anoInicio: m.anoInicio,
      anoFim: m.anoFim,
      estado: m.estado,
      notas: m.notas,
      fotoFrente: m.fotoFrenteQuadrada ? foto("frente") : null,
      fotoVerso: m.fotoVersoQuadrada ? foto("verso") : null,
      criadoEm: m.criadoEm.toISOString(),
      entrouNoAlbumEm: m.entrouNoAlbumEm.toISOString(),
    };
  });
});

export const obterAlbuns = cache(async (): Promise<Album[]> => {
  const { id } = await exigirUtilizador();
  return db
    .select({ id: album.id, nome: album.nome, pais: album.pais, numero: album.numero, ordem: album.ordem, moedas: count(moeda.id) })
    .from(album)
    .leftJoin(moeda, eq(moeda.albumId, album.id))
    .where(eq(album.utilizadorId, id))
    .groupBy(album.id)
    .orderBy(asc(album.pais), asc(album.numero), asc(album.ordem), asc(album.id));
});
