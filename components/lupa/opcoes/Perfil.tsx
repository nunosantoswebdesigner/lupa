import { guardarPerfil } from "@/lib/acoes/conta";

import type { Utilizador } from "@/lib/dados/tipos";
import { botao, campo } from "../botao";
import { BotaoSubmeter } from "../BotaoSubmeter";

export function Avatar({ nome, className }: { nome: string; className: string }) {
  return (
    <span aria-hidden="true" className={`flex flex-none items-center justify-center rounded-full bg-patina font-semibold text-parede ${className}`}>
      {nome[0]}
    </span>
  );
}

export function Perfil({ utilizador }: { utilizador: Utilizador }) {
  return (
    <form action={guardarPerfil} className="flex flex-1 flex-col gap-4 desk:flex-none">
      <Avatar nome={utilizador.nome} className="size-24 self-center text-4xl desk:size-20 desk:self-start desk:text-3xl" />
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Nome
        <input name="nome" required defaultValue={utilizador.nome} className={campo} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Email
        <input type="email" readOnly defaultValue={utilizador.email} className={`${campo} bg-feltro/40`} />
      </label>
      <p className="text-sm text-texto-2">É neste email que recebes o código de entrada.</p>
      <BotaoSubmeter className={`${botao()} mt-auto desk:mt-0 desk:self-start`}>Guardar alterações</BotaoSubmeter>
    </form>
  );
}
