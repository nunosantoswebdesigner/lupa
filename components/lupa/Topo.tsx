import Link from "next/link";
import type { ReactNode } from "react";

import { Icone } from "./Icone";

/** Cabeçalho dos ecrãs de segundo nível no telemóvel. */
export function Topo({ titulo, voltar, acao }: { titulo: string; voltar: string; acao?: ReactNode }) {
  return (
    <header className="flex items-center gap-2 px-3 pt-4 pb-3 desk:hidden">
      <Link href={voltar} aria-label="Voltar" className="flex size-11 items-center justify-center rounded-full">
        <Icone nome="voltar" />
      </Link>
      <h1 className="titulo flex-1 text-xl">{titulo}</h1>
      {acao}
    </header>
  );
}
