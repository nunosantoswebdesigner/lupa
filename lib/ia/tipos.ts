export const CAMPOS_LIDOS = ["nome", "pais", "valorFacial", "ano"] as const;
export type CampoLido = (typeof CAMPOS_LIDOS)[number];

/** O que a IA sugere. A pessoa confirma sempre antes de guardar. */
export type Leitura = { legivel: boolean; caixas: number[][] } & Record<CampoLido, { valor: string; duvida: boolean; nota: string }>;
