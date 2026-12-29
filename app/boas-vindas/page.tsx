import type { Metadata } from "next";

import { botao, campo } from "@/components/lupa/botao";
import { BotaoSubmeter } from "@/components/lupa/BotaoSubmeter";
import { Cavidade } from "@/components/lupa/Cavidade";
import { Simbolo } from "@/components/lupa/Logo";
import { concluirBoasVindas } from "@/lib/acoes/conta";
import { obterUtilizador } from "@/lib/dados";

export const metadata: Metadata = { title: "Bem-vindo" };

// Depende de quem tem sessão: nunca é gerado no build.
export const dynamic = "force-dynamic";

export default async function BoasVindas() {
  const utilizador = await obterUtilizador();

  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col desk:justify-center desk:py-10">
      <div className="flex flex-col gap-4 px-6 pt-14 pb-7 desk:pt-0">
        <p className="flex items-center gap-2.5 font-titulo text-2xl font-bold tracking-tight">
          <Simbolo tamanho={34} className="text-patina" />
          Lupa
        </p>
        <h1 className="titulo text-[34px]">Bem-vindo à Lupa</h1>
        <p className="text-texto-2">Vais ter a tua própria coleção. Mais ninguém vê as tuas moedas.</p>
      </div>

      <div aria-hidden="true" className="grid grid-cols-4 gap-3.5 bg-feltro px-6 py-[22px] desk:rounded-botao">
        <Cavidade foto="/moedas/escudos10-frente.svg" />
        <Cavidade />
        <Cavidade />
        <Cavidade />
      </div>

      <form action={concluirBoasVindas} className="flex flex-1 flex-col gap-6 px-6 pt-7 pb-[calc(24px+env(safe-area-inset-bottom))] desk:flex-none">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          O teu nome
          <input name="nome" required autoComplete="name" defaultValue={utilizador.nome} className={campo} />
        </label>
        <p className="flex flex-col gap-1.5 text-sm font-semibold">
          Email
          <span className="text-base font-normal">{utilizador.email}</span>
        </p>
        <BotaoSubmeter className={`${botao()} mt-auto`}>Criar a minha coleção</BotaoSubmeter>
      </form>
    </main>
  );
}
