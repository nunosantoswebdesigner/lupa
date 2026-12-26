import type { Album, Estado, Moeda, Utilizador } from "./tipos";

export const utilizador: Utilizador = { nome: "Fernando Sousa", email: "fernando@exemplo.pt" };

export const albuns: Album[] = [
  { id: "album-1", nome: "Álbum 1", tipo: "album", ordem: 1 },
  { id: "album-2", nome: "Álbum 2", tipo: "album", ordem: 2 },
  { id: "caixa", nome: "Caixa de madeira", tipo: "seccao", ordem: 3 },
];

type Linha = [desenho: string, valor: string, pais: string, de: number, ate: number, estado: Estado, album: string | null];

// Da mais recente para a mais antiga.
const linhas: Linha[] = [
  ["carlos", "500 réis", "Portugal", 1891, 1891, "MBC", "album-1"],
  ["reis960", "960 réis", "Brasil", 1815, 1815, "MBC", "caixa"],
  ["escudos10", "10 escudos", "Portugal", 1955, 1955, "SOBERBA", "album-1"],
  ["pataco", "40 réis", "Portugal", 1812, 1812, "BC", "album-1"],
  ["escudo", "1 escudo", "Portugal", 1916, 1916, "BELA", "album-1"],
  ["reis10", "10 réis", "Portugal", 1892, 1892, "MBC", "album-1"],
  ["pesetas", "5 pesetas", "Espanha", 1885, 1885, "MBC", "album-2"],
  ["centimos", "10 cêntimos", "França", 1855, 1855, "BC", "album-2"],
  ["penny", "1 penny", "Reino Unido", 1912, 1912, "MBC", "album-2"],
  ["escudos250", "2,50 escudos", "Portugal", 1951, 1951, "SOBERBA", "album-1"],
  ["denario", "1 denário", "Roma", 103, 111, "BC", "caixa"],
  ["reis2000", "2000 réis", "Brasil", 1924, 1924, "BELA", null],
];

export const moedas: Moeda[] = linhas.map(([desenho, valor, pais, de, ate, estado, album], i) => ({
  id: desenho,
  albumId: album,
  nome: desenho === "carlos" ? "500 réis, D. Carlos I" : valor,
  pais,
  valorFacial: valor,
  anoInicio: de,
  anoFim: ate,
  estado,
  notas: desenho === "carlos" ? "Comprada numa feira de velharias. Risco pequeno junto à data." : null,
  fotoFrente: `/moedas/${desenho}-frente.svg`,
  fotoVerso: desenho === "denario" ? null : `/moedas/${desenho}-verso.svg`,
  criadoEm: new Date(Date.UTC(2026, 11, 20 - i)).toISOString(),
}));
