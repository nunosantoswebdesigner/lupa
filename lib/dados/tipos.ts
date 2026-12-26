/** Espelham lib/db/schema.ts.  */
export const ESTADOS = ["MUITO_MAU", "MAU", "BOM", "MUITO_BOM", "EXCELENTE"] as const;
export type Estado = (typeof ESTADOS)[number];

export const NOME_ESTADO: Record<Estado, string> = {
  MUITO_MAU: "Muito mau",
  MAU: "Mau",
  BOM: "Bom",
  MUITO_BOM: "Muito bom",
  EXCELENTE: "Excelente",
};

export const DESCRICAO_ESTADO: Record<Estado, string> = {
  MUITO_MAU: "Muito gasta ou danificada, custa a identificar",
  MAU: "Muito gasta, mas identifica-se",
  BOM: "Desgaste geral, letras legíveis",
  MUITO_BOM: "Desgaste só nas zonas altas",
  EXCELENTE: "Sem desgaste visível a olho nu",
};

export type Album = {
  id: string;
  nome: string;
  pais: string | null;
  numero: number | null;
  ordem: number;
  /** Quantas moedas tem. */
  moedas: number;
};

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
  entrouNoAlbumEm: string;
};

export type Utilizador = { nome: string; email: string };
