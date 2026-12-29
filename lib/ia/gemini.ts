import "server-only";

import { CAMPOS_LIDOS, type Leitura } from "./tipos";

// Se o primeiro demorar ou estiver sobrecarregado, tenta-se o mais leve.
const MODELOS = ["gemini-3.6-flash", "gemini-3.1-flash-lite"];

const PEDIDO = `Estas são fotos de uma moeda antiga (frente e, se houver, verso).
Lê apenas o que se vê. Nunca adivinhes: se um dado não se ler, deixa "valor" vazio.
Responde em português de Portugal.
- nome: nome curto, por exemplo "500 réis, D. Carlos I".
- pais: país emissor, pelo nome atual em português. Conta o que a legenda diz (por exemplo "REI DE PORTUGAL" dá "Portugal").
- valorFacial: por exemplo "500 réis".
- ano: só os algarismos do ano cunhado.
Em cada campo, "nota" é uma frase muito curta sobre onde o leste ("Lido na legenda") ou o que confirmar ("O último algarismo está gasto"), e "duvida" é verdadeiro quando não tens a certeza.
"legivel" é falso se não for uma moeda ou não se conseguir ler nada.
Não digas se a moeda existe ou não, nem fales de preços.
"caixas" tem uma entrada por foto, pela mesma ordem: [ymin, xmin, ymax, xmax] de 0 a 1000, à volta de toda a moeda e só dela, sem sombras nem fundo. Se a moeda estiver num cartão, cápsula ou bolsa, a caixa é só a da moeda, sem o cartão. Se numa foto não houver moeda, a entrada é uma lista vazia.`;

const CAMPO = {
  type: "OBJECT",
  properties: { valor: { type: "STRING" }, duvida: { type: "BOOLEAN" }, nota: { type: "STRING" } },
  required: ["valor", "duvida", "nota"],
};

export async function lerComGemini(fotos: Buffer[]): Promise<Leitura> {
  const chave = process.env.GEMINI_API_KEY;
  if (!chave) throw new Error("Falta GEMINI_API_KEY.");

  let falha: unknown;
  for (const modelo of MODELOS) {
    try {
      return await pedir(modelo, chave, fotos);
    } catch (erro) {
      console.error(`Leitura com ${modelo}:`, erro);
      falha = erro;
    }
  }
  throw falha;
}

async function pedir(modelo: string, chave: string, fotos: Buffer[]): Promise<Leitura> {
  const resposta = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": chave },
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      contents: [{ parts: [...fotos.map((f) => ({ inline_data: { mime_type: "image/jpeg", data: f.toString("base64") } })), { text: PEDIDO }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            legivel: { type: "BOOLEAN" },
            caixas: { type: "ARRAY", items: { type: "ARRAY", items: { type: "INTEGER" } } },
            ...Object.fromEntries(CAMPOS_LIDOS.map((c) => [c, CAMPO])),
          },
          required: ["legivel", "caixas", ...CAMPOS_LIDOS],
        },
      },
    }),
  });
  if (!resposta.ok) throw new Error(`Gemini ${resposta.status}: ${(await resposta.text()).slice(0, 300)}`);

  const corpo = await resposta.json();
  const texto = corpo.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("");
  return JSON.parse(texto) as Leitura;
}
