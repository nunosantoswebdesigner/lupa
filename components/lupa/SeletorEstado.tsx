"use client";

import { useState } from "react";

import { DESCRICAO_ESTADO, ESTADOS, NOME_ESTADO, type Estado } from "@/lib/dados/tipos";
import { cn } from "@/lib/utils";

/** Cinco botões: em duas linhas no telemóvel, numa só no desktop. Tocar outra vez limpa. */
export function SeletorEstado({ inicial }: { inicial: Estado | null }) {
  const [estado, setEstado] = useState(inicial);

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">Estado de conservação</legend>
      <input type="hidden" name="estado" value={estado ?? ""} />
      <div className="grid grid-cols-3 gap-1.5 min-[1100px]:grid-cols-5">
        {ESTADOS.map((e) => (
          <button
            key={e}
            type="button"
            aria-pressed={estado === e}
            onClick={() => setEstado(estado === e ? null : e)}
            className={cn(
              "min-h-11 rounded-campo border-[1.5px] border-borda-campo text-[15px] font-semibold",
              estado === e && "border-patina bg-patina text-parede",
            )}
          >
            {NOME_ESTADO[e]}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-1.5 text-sm text-texto-2">
        {estado ? DESCRICAO_ESTADO[estado] : "Sem estado escolhido"}
      </p>
    </fieldset>
  );
}
