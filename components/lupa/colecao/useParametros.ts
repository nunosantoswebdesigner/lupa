"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

/** Muda os filtros no endereço, mantendo os restantes. */
export function useParametros() {
  const router = useRouter();
  const caminho = usePathname();
  const atuais = useSearchParams();
  const [, iniciar] = useTransition();

  function mudar(alterar: (p: URLSearchParams) => void) {
    const p = new URLSearchParams(window.location.search);
    alterar(p);
    const q = p.toString();
    iniciar(() => router.replace(q ? `${caminho}?${q}` : caminho, { scroll: false }));
  }

  return { atuais, mudar };
}
