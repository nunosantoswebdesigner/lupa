import { quadradoDa, type Caixa } from "@/lib/recorte";

const MAXIMO = 2400;

/**
 * Reduz a foto no browser antes de a enviar (e de caminho retira os metadados).
 * Se o browser não souber abrir o formato, por exemplo HEIC, vai como está e o servidor converte.
 */
export async function prepararFoto(ficheiro: File): Promise<File> {
  try {
    const imagem = await createImageBitmap(ficheiro, { imageOrientation: "from-image" });
    const escala = Math.min(1, MAXIMO / Math.max(imagem.width, imagem.height));
    const tela = document.createElement("canvas");
    tela.width = Math.round(imagem.width * escala);
    tela.height = Math.round(imagem.height * escala);
    tela.getContext("2d")!.drawImage(imagem, 0, 0, tela.width, tela.height);
    imagem.close();
    const blob = await new Promise<Blob | null>((ok) => tela.toBlob(ok, "image/jpeg", 0.9));
    return blob ? new File([blob], "foto.jpg", { type: "image/jpeg" }) : ficheiro;
  } catch {
    return ficheiro;
  }
}

/** Pré-visualização do recorte. Devolve null se o browser não souber abrir a foto. */
export async function recortarFoto(ficheiro: File, caixa: Caixa): Promise<string | null> {
  try {
    const imagem = await createImageBitmap(ficheiro, { imageOrientation: "from-image" });
    const q = quadradoDa(caixa, imagem.width, imagem.height);
    const tela = document.createElement("canvas");
    tela.width = tela.height = Math.min(q.width, 1200);
    tela.getContext("2d")!.drawImage(imagem, q.left, q.top, q.width, q.height, 0, 0, tela.width, tela.height);
    imagem.close();
    const blob = await new Promise<Blob | null>((ok) => tela.toBlob(ok, "image/jpeg", 0.9));
    return blob && URL.createObjectURL(blob);
  } catch {
    return null;
  }
}
