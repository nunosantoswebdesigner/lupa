import { auth } from "@/lib/auth/server";
import { paraLeitura } from "@/lib/fotos";
import { lerComGemini } from "@/lib/ia/gemini";

// Dois modelos com 15 segundos cada, mais a preparação das fotos.
export const maxDuration = 60;

/** Diz o que falhou, sem mostrar detalhes do serviço. */
function motivo(erro: unknown) {
  const m = erro instanceof Error ? `${erro.name} ${erro.message}` : "";
  if (m.includes("Falta GEMINI_API_KEY")) return "A chave da IA não está configurada no servidor.";
  if (/Gemini (400|401|403)/.test(m)) return "A Google recusou o pedido ou a chave da IA.";
  if (m.includes("Gemini 429")) return "O limite gratuito da IA foi atingido.";
  if (/TimeoutError|Gemini 503/.test(m)) return "A IA está sobrecarregada.";
  return "Não foi possível ler as fotos.";
}

/**
 * Lê as fotos sem guardar nada. É uma rota e não uma ação para se poder cancelar
 * e para não prender os outros pedidos enquanto a IA pensa.
 */
export async function POST(pedido: Request) {
  const { data } = await auth.getSession();
  if (!data?.user) return Response.json({ erro: "A sessão terminou. Entra outra vez." }, { status: 401 });

  try {
    const dados = await pedido.formData();
    const ficheiros = ["frente", "verso"].map((l) => dados.get(l)).filter((f): f is File => f instanceof File && f.size > 0);
    if (!ficheiros.length) return Response.json({ erro: "Junta pelo menos uma foto." }, { status: 400 });
    return Response.json({ leitura: await lerComGemini(await Promise.all(ficheiros.map(paraLeitura))) });
  } catch (erro) {
    console.error(erro);
    return Response.json({ erro: `${motivo(erro)} Preenche à mão ou tenta outra vez.` }, { status: 502 });
  }
}
