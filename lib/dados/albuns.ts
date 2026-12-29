/**
 * Álbuns por país: "Portugal 1", "Portugal 2". Um álbum pode ter nome próprio ("Portugal Comemorativo"):
 * fica sem número e só recebe as moedas que a pessoa lá puser. Serve no servidor e no browser.
 */
import { POR_PAGINA } from "../paginacao-album";
import type { Album } from "./tipos";

export const PAGINAS_POR_ALBUM = 10;
export const POR_ALBUM = PAGINAS_POR_ALBUM * POR_PAGINA;

/** Sem maiúsculas, acentos nem espaços a mais: "frança " e "Franca" são o mesmo país. */
export const chavePais = (pais: string) =>
  pais.normalize("NFD").replace(/\p{M}/gu, "").replace(/\s+/g, " ").trim().toLocaleLowerCase("pt");

export const doPais = (albuns: Album[], pais: string) =>
  albuns.filter((a) => a.pais && chavePais(a.pais) === chavePais(pais)).sort((a, b) => (a.numero ?? 0) - (b.numero ?? 0));

export const proximoNumero = (albuns: Album[], pais: string) => Math.max(0, ...doPais(albuns, pais).map((a) => a.numero ?? 0)) + 1;

/** Para onde vai uma moeda deste país: o primeiro álbum com lugar, ou um novo. */
export function destino(albuns: Album[], pais: string) {
  const comLugar = doPais(albuns, pais).find((a) => a.numero !== null && a.moedas < POR_ALBUM);
  return comLugar ? { album: comLugar, numero: null } : { album: null, numero: proximoNumero(albuns, pais) };
}

export const paises = (albuns: Album[]) => [...new Set(albuns.flatMap((a) => (a.pais ? [a.pais] : [])))].sort((a, b) => a.localeCompare(b, "pt"));
