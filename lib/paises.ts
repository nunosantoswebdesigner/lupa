/** Do nome do país em português (como está nos álbuns) para o código da bandeira. */
import { chavePais } from "./dados/albuns";

const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
// Grupos e reservas que têm nome mas não são países.
const FORA = new Set(["EU", "EZ", "UN", "QO", "ZZ", "XA", "XB"]);
// Códigos antigos que repetem o nome de um país atual (DD é "Alemanha") e não têm bandeira.
const ANTIGOS = new Set(["AN", "BU", "CS", "DD", "FX", "NH", "NT", "RH", "SU", "TP", "VD", "YD", "YU", "ZR"]);

/** Outras maneiras de escrever. */
const OUTROS: Record<string, string> = {
  holanda: "nl",
  inglaterra: "gb-eng",
  escocia: "gb-sct",
  "pais de gales": "gb-wls",
  "gra-bretanha": "gb",
  eua: "us",
  "estados unidos da america": "us",
  "republica checa": "cz",
  irao: "ir",
  vietname: "vn",
  moldavia: "md",
  "cabo verde": "cv",
  "timor-leste": "tl",
  "costa do marfim": "ci",
};

let mapa: Map<string, string> | null = null;

function construir() {
  const nomes = new Intl.DisplayNames(["pt-PT"], { type: "region", fallback: "none" });
  const m = new Map<string, string>(Object.entries(OUTROS));
  for (const a of LETRAS) {
    for (const b of LETRAS) {
      const codigo = a + b;
      const nome = !FORA.has(codigo) && !ANTIGOS.has(codigo) && nomes.of(codigo);
      if (nome && !m.has(chavePais(nome))) m.set(chavePais(nome), codigo.toLowerCase());
    }
  }
  return m;
}

/** null quando o país não é reconhecido (por exemplo, um país que já não existe). */
export function codigoPais(pais: string | null | undefined) {
  if (!pais) return null;
  mapa ??= construir();
  return mapa.get(chavePais(pais)) ?? null;
}
