"use client";

import { Select } from "@base-ui/react/select";

import { cn } from "@/lib/utils";
import { Bandeira } from "./Bandeira";
import { Icone } from "./Icone";

export type Opcao = { valor: string; nome: string; pais?: string | null; desligada?: boolean };

type Props = {
  etiqueta: string;
  opcoes: Opcao[];
  valor: string;
  mudar: (valor: string) => void;
  /** Para seguir junto com o formulário. */
  name?: string;
  className?: string;
};

/** Lista de escolha com a bandeira do país, no botão e em cada linha. */
export function Escolha({ etiqueta, opcoes, valor, mudar, name, className }: Props) {
  const escolhida = opcoes.find((o) => o.valor === valor) ?? opcoes[0];

  return (
    <Select.Root name={name} value={escolhida.valor} onValueChange={(v) => mudar(v as string)}>
      <Select.Trigger
        aria-label={etiqueta}
        className={cn(
          "flex h-12 items-center gap-2.5 rounded-campo border-[1.5px] border-borda-campo bg-parede px-3 text-base font-normal text-tinta",
          className,
        )}
      >
        <Bandeira pais={escolhida.pais} />
        <span className="min-w-0 flex-1 truncate text-left">{escolhida.nome}</span>
        <Select.Icon className="flex-none">
          <Icone nome="seguinte" tamanho={16} className="rotate-90" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner alignItemWithTrigger={false} sideOffset={6} className="z-50 outline-none">
          <Select.Popup className="max-h-[min(360px,var(--available-height))] min-w-(--anchor-width) overflow-y-auto rounded-botao border border-linha bg-parede p-1 shadow-lg">
            {opcoes.map((o) => (
              <Select.Item
                key={o.valor}
                value={o.valor}
                disabled={o.desligada}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-campo px-3 text-base font-normal outline-none data-disabled:opacity-50 data-highlighted:bg-feltro data-selected:font-semibold"
              >
                <Bandeira pais={o.pais} />
                <Select.ItemText>{o.nome}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
