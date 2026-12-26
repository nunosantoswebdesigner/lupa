import Link from "next/link";

import { cn } from "@/lib/utils";

const SEPARADORES = [
  ["perfil", "/opcoes", "Perfil e exportar"],
  ["albuns", "/opcoes/albuns", "Álbuns e secções"],
] as const;

/** Título e separadores das opções no desktop. */
export function Separadores({ ativo }: { ativo: "perfil" | "albuns" }) {
  return (
    <div className="px-9 pt-[26px] max-desk:hidden">
      <h1 className="titulo text-[38px]">Opções</h1>
      <nav aria-label="Secções das opções" className="mt-4 flex gap-7 border-b border-linha font-semibold">
        {SEPARADORES.map(([id, href, nome]) => (
          <Link
            key={id}
            href={href}
            aria-current={ativo === id ? "page" : undefined}
            className={cn("-mb-px flex min-h-11 items-center border-b-[3px] border-transparent", ativo === id && "border-patina text-patina")}
          >
            {nome}
          </Link>
        ))}
      </nav>
    </div>
  );
}
