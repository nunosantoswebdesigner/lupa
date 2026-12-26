/** Onde está uma moeda no álbum. Calcula-se, não se guarda. */
import { lugaresDaPagina, paginaDe, POR_PAGINA } from "../paginacao-album";
import type { Moeda } from "./tipos";

/** Ordem dentro do álbum: a que entrou por último fica no fim. */
export const porEntrada = (a: Moeda, b: Moeda) => a.entrouNoAlbumEm.localeCompare(b.entrouNoAlbumEm) || a.id.localeCompare(b.id);

export function posicaoNoAlbum(moedas: Moeda[], moeda: Moeda) {
  if (!moeda.albumId) return null;
  const doAlbum = moedas
    .filter((m) => m.albumId === moeda.albumId)
    .sort(porEntrada);
  const indice = doAlbum.findIndex((m) => m.id === moeda.id);
  const pagina = paginaDe(indice);
  return { pagina, lugar: indice % POR_PAGINA, lugares: lugaresDaPagina(doAlbum, pagina).map(Boolean) };
}
