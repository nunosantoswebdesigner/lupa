/** Fotos no armazenamento privado da Neon. */
import "server-only";

import { randomUUID } from "node:crypto";

import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";
import convert from "heic-convert";
import sharp from "sharp";

import { quadradoDa, type Caixa } from "./recorte";

export const armazem = () => new Files({ adapter: neon({ bucket: "fotos" }) });

const LIMITE = 15 * 1024 * 1024;

async function abrir(ficheiro: File) {
  if (ficheiro.size > LIMITE) throw new Error("A foto é demasiado grande.");
  let bytes: Buffer = Buffer.from(await ficheiro.arrayBuffer());
  // O sharp não lê HEIC. A marca "ftyp" com "hei" ou "mif" identifica o formato.
  if (/^ftyp(hei|hev|mif|msf)/.test(bytes.subarray(4, 11).toString("latin1"))) {
    bytes = Buffer.from(await convert({ buffer: bytes as unknown as ArrayBuffer, format: "JPEG", quality: 0.92 }));
  }
  return sharp(bytes, { limitInputPixels: 60_000_000 }).rotate();
}

/** Versão mais pequena, para enviar à IA. */
export async function paraLeitura(ficheiro: File) {
  const imagem = await abrir(ficheiro);
  return imagem.resize(1600, 1600, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();
}

/**
 * Guarda a foto (até 1600 px) e a versão quadrada dos tabuleiros (até 1000 px).
 * Cerca de 0,6 MB por moeda, com os dois lados.
 * O sharp não copia os metadados, por isso a localização fica de fora.
 */
export async function guardarFoto(utilizadorId: string, moedaId: string, lado: "frente" | "verso", ficheiro: File, caixa?: Caixa) {
  const imagem = await abrir(ficheiro);
  // A original fica inteira; só a versão dos tabuleiros é recortada à volta da moeda.
  let recorte = imagem.clone();
  if (caixa) {
    // As medidas têm de ser as da foto já rodada.
    const { data, info } = await imagem.clone().toBuffer({ resolveWithObject: true });
    recorte = sharp(data).extract(quadradoDa(caixa, info.width, info.height));
  }
  const [original, quadrada] = await Promise.all([
    imagem.clone().resize(1600, 1600, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toBuffer(),
    // Sem caixa, recorta ao centro: a moeda é fotografada dentro do círculo.
    recorte.resize(1000, 1000, { fit: "cover", withoutEnlargement: Boolean(caixa) }).jpeg({ quality: 82, mozjpeg: true }).toBuffer(),
  ]);

  const base = `${utilizadorId}/${moedaId}/${lado}-${randomUUID()}`;
  const chaves = { original: `${base}.jpg`, quadrada: `${base}-q.jpg` };
  await Promise.all([
    armazem().upload(chaves.original, original, { contentType: "image/jpeg" }),
    armazem().upload(chaves.quadrada, quadrada, { contentType: "image/jpeg" }),
  ]);
  return chaves;
}

/** Apagar fotos nunca faz falhar a ação principal. */
export async function apagarFotos(chaves: (string | null)[]) {
  const resultados = await Promise.allSettled(chaves.filter((c) => c !== null).map((c) => armazem().delete(c)));
  for (const r of resultados) if (r.status === "rejected") console.error("Foto por apagar:", r.reason);
}
