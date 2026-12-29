import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { botao } from "./botao";
import { Simbolo } from "./Logo";

/** Ecrã de falha, com o caminho de volta ao início. */
export function PaginaErro({ titulo, texto, children }: { titulo: string; texto: string; children?: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
      <Simbolo tamanho={56} className="text-patina" />
      <h1 className="titulo text-[34px]">{titulo}</h1>
      <p className="max-w-sm text-texto-2">{texto}</p>
      <div className="mt-2 flex w-full max-w-xs flex-col gap-3">
        {children}
        {/* Carrega a página de novo, para não ficar o estado estragado. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={cn(botao({ tipo: children ? "secundario" : "principal" }))}>
          Ir para o início
        </a>
      </div>
    </main>
  );
}
