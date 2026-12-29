"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { Icone, type NomeIcone } from "./Icone";
import { Simbolo } from "./Logo";

const itens: { href: string; nome: string; icone: NomeIcone }[] = [
  { href: "/", nome: "Home", icone: "home" },
  { href: "/nova", nome: "Nova", icone: "nova" },
  { href: "/colecao", nome: "Coleção", icone: "colecao" },
  { href: "/albuns", nome: "Álbuns", icone: "album" },
  { href: "/opcoes", nome: "Opções", icone: "opcoes" },
];

export function Menu({ nome }: { nome: string }) {
  const caminho = usePathname();
  const ativo = (href: string) => (href === "/" ? caminho === "/" : caminho.startsWith(href));
  const primeiro = nome.split(" ")[0];

  return (
    <nav
      aria-label="Menu principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-linha bg-parede pb-[env(safe-area-inset-bottom)] desk:sticky desk:top-0 desk:flex desk:h-dvh desk:flex-col desk:gap-1.5 desk:border-t-0 desk:border-r desk:px-3.5 desk:py-6"
    >
      <Link href="/" className="hidden items-center gap-2.5 px-3 pb-[22px] font-titulo text-[26px] font-bold tracking-tight desk:flex">
        <Simbolo tamanho={32} className="text-patina" />
        Lupa
      </Link>

      <ul className="grid h-[83px] grid-cols-5 desk:flex desk:h-auto desk:flex-col desk:gap-1.5">
        {itens.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={ativo(item.href) ? "page" : undefined}
              className={cn(
                "flex h-full flex-col items-center justify-center gap-1 text-[13px] font-semibold text-texto-menu",
                "desk:min-h-[46px] desk:flex-row desk:justify-start desk:gap-3 desk:rounded-campo desk:px-3 desk:text-base",
                ativo(item.href) && "text-patina desk:bg-feltro desk:text-patina-escura",
              )}
            >
              <Icone nome={item.icone} />
              {item.nome}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-auto hidden items-center gap-2.5 px-3 pt-4 text-[15px] font-semibold desk:flex">
        <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-patina text-parede">
          {primeiro[0]}
        </span>
        {primeiro}
      </div>
    </nav>
  );
}
