export const uuidValido = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** Texto de um formulário, aparado e com limite. Vazio passa a null. */
export function texto(dados: FormData, nome: string, maximo = 200) {
  const v = dados.get(nome);
  return typeof v === "string" && v.trim() ? v.trim().slice(0, maximo) : null;
}

/** "1891", "103 a 111" ou "-44" (antes de Cristo). O que não se percebe fica vazio. */
export function anos(valor: string | null) {
  const numeros = valor?.match(/-?\d{1,4}/g)?.map(Number) ?? [];
  if (!numeros.length) return { anoInicio: null, anoFim: null };
  const [a, b = a] = numeros;
  return { anoInicio: Math.min(a, b), anoFim: Math.max(a, b) };
}
