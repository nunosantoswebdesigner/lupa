"use client";

import { atualizarMoeda } from "@/lib/acoes/moedas";
import type { Album, Moeda } from "@/lib/dados/tipos";
import { FormMoeda } from "../FormMoeda";
import { useFotos } from "../fotos/useFotos";

export function EditarMoeda({ moeda, albuns }: { moeda: Moeda; albuns: Album[] }) {
  const { fotos, escolher } = useFotos(moeda.fotoFrente, moeda.fotoVerso);

  return (
    <FormMoeda
      titulo="Editar moeda"
      moeda={moeda}
      albuns={albuns}
      fotos={fotos}
      escolher={escolher}
      voltar={{ href: `/colecao/${moeda.id}` }}
      botaoGuardar="Guardar alterações"
      guardar={(dados) => atualizarMoeda(moeda.id, dados)}
    />
  );
}
