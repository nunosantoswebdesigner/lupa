"use server";

import { exigirUtilizador } from "../auth/sessao";
import { paraLeitura } from "../fotos";
import { lerComGemini } from "../ia/gemini";

/** Lê as fotos sem guardar nada. */
export async function lerMoeda(dados: FormData) {
  await exigirUtilizador();
  const ficheiros = ["frente", "verso"].map((l) => dados.get(l)).filter((f): f is File => f instanceof File && f.size > 0);
  if (!ficheiros.length) return { erro: "Junta pelo menos uma foto." } as const;
  try {
    return { leitura: await lerComGemini(await Promise.all(ficheiros.map(paraLeitura))) } as const;
  } catch (erro) {
    console.error(erro);
    return { erro: "Não foi possível ler as fotos. Preenche à mão ou tenta outra vez." } as const;
  }
}
