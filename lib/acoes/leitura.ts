"use server";

import { exigirUtilizador } from "../auth/sessao";
import { paraLeitura } from "../fotos";
import { lerComGemini } from "../ia/gemini";

/** Diz o que falhou, sem mostrar detalhes do serviço. */
function motivo(erro: unknown) {
  const m = erro instanceof Error ? `${erro.name} ${erro.message}` : "";
  if (m.includes("Falta GEMINI_API_KEY")) return "A chave da IA não está configurada no servidor.";
  if (/Gemini (400|401|403)/.test(m)) return "A Google recusou o pedido ou a chave da IA.";
  if (m.includes("Gemini 429")) return "O limite gratuito da IA foi atingido.";
  if (/TimeoutError|Gemini 503/.test(m)) return "A IA está sobrecarregada.";
  return "Não foi possível ler as fotos.";
}

/** Lê as fotos sem guardar nada. */
export async function lerMoeda(dados: FormData) {
  await exigirUtilizador();
  const ficheiros = ["frente", "verso"].map((l) => dados.get(l)).filter((f): f is File => f instanceof File && f.size > 0);
  if (!ficheiros.length) return { erro: "Junta pelo menos uma foto." } as const;
  try {
    return { leitura: await lerComGemini(await Promise.all(ficheiros.map(paraLeitura))) } as const;
  } catch (erro) {
    console.error(erro);
    return { erro: `${motivo(erro)} Preenche à mão ou tenta outra vez.` } as const;
  }
}
