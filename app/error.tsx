"use client";

import { useEffect } from "react";

import { botao } from "@/components/lupa/botao";
import { PaginaErro } from "@/components/lupa/PaginaErro";

export default function Erro({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <PaginaErro titulo="Algo correu mal" texto="Não foi culpa tua. O que já estava guardado continua guardado.">
      <button type="button" onClick={retry} className={botao()}>
        Tentar outra vez
      </button>
    </PaginaErro>
  );
}
