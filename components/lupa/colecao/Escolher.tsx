"use client";

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";

import { useParametros } from "./useParametros";

type Props = { id: string; escolhida: boolean; className?: string; children: ReactNode };

/** Abre a ficha. Quando há espaço para o resumo (1100 px), mostra-o à direita. */
export function Escolher({ id, escolhida, className, children }: Props) {
  const { mudar } = useParametros();

  function clicar(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !window.matchMedia("(min-width: 1100px)").matches) return;
    e.preventDefault();
    mudar((p) => p.set("moeda", id));
  }

  return (
    <Link href={`/colecao/${id}`} onClick={clicar} aria-current={escolhida ? "true" : undefined} className={className}>
      {children}
    </Link>
  );
}
