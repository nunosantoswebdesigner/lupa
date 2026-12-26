"use client";

import { useState } from "react";

import { SEM_FOTO } from "@/lib/dados/formatar";

import { prepararFoto } from "./preparar";

export type Foto = { ficheiro: File | null; url: string | null };

/** As duas fotos de um formulário: a que já existe ou a que se acabou de escolher. */
export function useFotos(frente: string | null = null, verso: string | null = null) {
  const [fotos, setFotos] = useState<Foto[]>([
    { ficheiro: null, url: frente },
    { ficheiro: null, url: verso },
  ]);

  async function escolher(ficheiros: FileList | File[] | null, primeiro: number) {
    const escolhidas = [...(ficheiros ?? [])].slice(0, 2 - primeiro);
    const prontas = await Promise.all(escolhidas.map(prepararFoto));
    setFotos((atuais) =>
      atuais.map((atual, i) => {
        const nova = prontas[i - primeiro];
        if (!nova) return atual;
        // Se ficou em HEIC, este browser não a sabe mostrar. O servidor converte ao guardar.
        const heic = /hei[cf]$/i.test(nova.type) || /\.hei[cf]$/i.test(nova.name);
        return { ficheiro: nova, url: heic ? SEM_FOTO : URL.createObjectURL(nova) };
      }),
    );
  }

  return { fotos, escolher };
}
