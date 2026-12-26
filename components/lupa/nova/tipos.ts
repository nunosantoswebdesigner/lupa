/** Casos do resultado. Na fase 6 passam a vir da IA e do catálogo. */
export const CASOS = ["existe", "repetida", "nao-existe", "ilegivel", "sem-catalogo"] as const;
export type Caso = (typeof CASOS)[number];

export const PASSOS = ["fotografar", "analise", "resultado", "completar", "guardada", "manual"] as const;
export type Passo = (typeof PASSOS)[number];
