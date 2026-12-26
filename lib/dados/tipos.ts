/** Espelham lib/db/schema.ts. Na fase de layout vêm de lib/dados/exemplo.ts. */
export const ESTADOS = ["REG", "BC", "MBC", "BELA", "SOBERBA", "FDC"] as const;
export type Estado = (typeof ESTADOS)[number];

export const NOME_ESTADO: Record<Estado, string> = {
  REG: "REG",
  BC: "BC",
  MBC: "MBC",
  BELA: "Bela",
  SOBERBA: "Soberba",
  FDC: "FDC",
};

export type Album = { id: string; nome: string; tipo: "album" | "seccao"; ordem: number };

export type Moeda = {
  id: string;
  albumId: string | null;
  nome: string;
  pais: string | null;
  valorFacial: string | null;
  anoInicio: number | null;
  anoFim: number | null;
  estado: Estado | null;
  notas: string | null;
  fotoFrente: string | null;
  fotoVerso: string | null;
  criadoEm: string;
};

export type Utilizador = { nome: string; email: string };
