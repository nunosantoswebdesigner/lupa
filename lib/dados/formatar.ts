import type { Moeda } from "./tipos";

export function ano(m: Pick<Moeda, "anoInicio" | "anoFim">) {
  if (m.anoInicio === null) return "";
  return m.anoFim === null || m.anoFim === m.anoInicio ? String(m.anoInicio) : `${m.anoInicio} a ${m.anoFim}`;
}

export const paisEAno = (m: Moeda) => [m.pais, ano(m)].filter(Boolean).join(", ");

export const contagem = (n: number) => `${n} ${n === 1 ? "moeda" : "moedas"}`;

/** Nas grelhas e listas mostra-se o valor facial; sem ele, o nome. */
export const rotulo = (m: Moeda) => m.valorFacial || m.nome;

/** Imagem provisória de uma moeda que ainda não tem foto. Não se grava na base de dados. */
export const SEM_FOTO = "/sem-foto.svg";
export const frenteDe = (m: Pick<Moeda, "fotoFrente">) => m.fotoFrente ?? SEM_FOTO;
