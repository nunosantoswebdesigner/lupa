/** Filtros da coleção, guardados no endereço. */
import { ano } from "./formatar";
import { porEntrada } from "./posicao";
import type { Moeda } from "./tipos";

export type Parametros = Record<string, string | string[] | undefined>;

export const ORDENS = [
  ["antigas", "Guardadas há mais tempo"],
  ["recentes", "Guardadas há menos tempo"],
  ["ano", "Ano, do mais antigo"],
  ["ano-desc", "Ano, do mais recente"],
] as const;

export const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export const varios = (v: string | string[] | undefined) => (v === undefined ? [] : [v].flat()).filter(Boolean);

const normalizar = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export const faltamDados = (m: Moeda) => !m.pais || !m.valorFacial || m.anoInicio === null || !m.estado;

export function filtrar(moedas: Moeda[], p: Parametros) {
  const termos = normalizar(um(p.q)).split(/\s+/).filter(Boolean);
  const paises = varios(p.pais);
  const estados = varios(p.estado);
  const albuns = varios(p.album);
  const de = Number.parseInt(um(p.de), 10);
  const ate = Number.parseInt(um(p.ate), 10);
  const falta = um(p.falta);

  const lista = moedas.filter((m) => {
    const texto = normalizar(`${m.valorFacial ?? ""} ${ano(m)} ${m.pais ?? ""}`);
    if (!termos.every((t) => texto.includes(t))) return false;
    if (paises.length && !paises.includes(m.pais ?? "")) return false;
    if (estados.length && !estados.includes(m.estado ?? "")) return false;
    if (albuns.length && !albuns.includes(m.albumId ?? "sem")) return false;
    if (!Number.isNaN(de) && (m.anoFim === null || m.anoFim < de)) return false;
    if (!Number.isNaN(ate) && (m.anoInicio === null || m.anoInicio > ate)) return false;
    if (falta === "dados" && !faltamDados(m)) return false;
    if (falta === "verso" && (!m.fotoFrente || m.fotoVerso)) return false;
    return true;
  });

  const ordem = um(p.ordem);
  // Com um álbum escolhido, a ordem é a das casas do álbum verdadeiro.
  if (!ordem && albuns.length === 1 && albuns[0] !== "sem") return lista.sort(porEntrada);
  return lista.sort((a, b) => {
    if (ordem === "ano") return (a.anoInicio ?? Infinity) - (b.anoInicio ?? Infinity);
    if (ordem === "ano-desc") return (b.anoInicio ?? -Infinity) - (a.anoInicio ?? -Infinity);
    // Como num álbum: a primeira guardada fica em primeiro.
    const antigas = a.criadoEm.localeCompare(b.criadoEm);
    return ordem === "recentes" ? -antigas : antigas;
  });
}
