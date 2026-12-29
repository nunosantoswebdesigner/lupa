"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";

import { cn } from "@/lib/utils";
import { botao } from "../botao";
import { BotaoSubmeter } from "../BotaoSubmeter";
import { Icone } from "../Icone";

type Props = { titulo: string; aviso: string; acao: () => Promise<void> };

/** Confirmação: folha que sobe de baixo no telemóvel, janela ao centro no desktop. */
export function Apagar({ titulo, aviso, acao }: Props) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger
        aria-label="Apagar moeda"
        className="flex size-11 items-center justify-center rounded-full desk:h-[52px] desk:w-auto desk:gap-2 desk:rounded-botao desk:border-[1.5px] desk:border-borda-campo desk:px-[22px] desk:font-semibold desk:text-cobre"
      >
        <Icone nome="apagar" tamanho={20} />
        <span className="max-desk:hidden">Apagar</span>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-tinta/55" />
        <AlertDialog.Popup className="fixed inset-x-0 bottom-0 z-50 flex flex-col gap-3.5 rounded-t-folha bg-parede px-5 pt-7 pb-[calc(24px+env(safe-area-inset-bottom))] desk:inset-auto desk:top-1/2 desk:left-1/2 desk:w-[420px] desk:-translate-x-1/2 desk:-translate-y-1/2 desk:rounded-folha desk:p-7">
          <AlertDialog.Title className="titulo text-2xl">{titulo}</AlertDialog.Title>
          <AlertDialog.Description className="text-texto-2">{aviso}</AlertDialog.Description>
          <form action={acao} className="mt-2 flex flex-col gap-3">
            <BotaoSubmeter className={botao({ tipo: "apagar" })}>Apagar moeda</BotaoSubmeter>
            <AlertDialog.Close className={cn(botao({ tipo: "secundario" }))}>Manter moeda</AlertDialog.Close>
          </form>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
