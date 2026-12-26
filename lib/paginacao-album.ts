/** Cada página de álbum tem 3 colunas por 4 linhas. */
export const COLUNAS = 3;
export const LINHAS = 4;
export const POR_PAGINA = COLUNAS * LINHAS;

/** índice: posição da moeda na ordem do álbum, a começar em 0. */
export const paginaDe = (indice: number) => Math.floor(indice / POR_PAGINA) + 1;

export const totalPaginas = (moedas: number) => Math.max(1, Math.ceil(moedas / POR_PAGINA));

/** Devolve sempre 12 lugares. Os vazios (null) só aparecem no fim da última página. */
export function lugaresDaPagina<T>(moedas: readonly T[], pagina: number): (T | null)[] {
  const inicio = (pagina - 1) * POR_PAGINA;
  return Array.from({ length: POR_PAGINA }, (_, i) => moedas[inicio + i] ?? null);
}
