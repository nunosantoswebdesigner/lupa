/** Onde está uma moeda no álbum. Calcula-se, não se guarda. */
import { lugaresDaPagina, paginaDe, POR_PAGINA } from "../paginacao-album";
import type { Moeda } from "./tipos";

export function posicaoNoAlbum(moedas: Moeda[], moeda: Moeda) {
  if (!moeda.albumId) return null;
  // Ordem de entrada: a mais recente fica no fim.
  const doAlbum = moedas
    .filter((m) => m.albumId === moeda.albumId)
    .sort((a, b) => a.criadoEm.localeCompare(b.criadoEm) || a.id.localeCompare(b.id));
  const indice = doAlbum.findIndex((m) => m.id === moeda.id);
  const pagina = paginaDe(indice);
  return { pagina, lugar: indice % POR_PAGINA, lugares: lugaresDaPagina(doAlbum, pagina).map(Boolean) };
}
