"use client";

import { useState, type FormEvent } from "react";

import { contagem } from "@/lib/dados/formatar";
import { botao } from "../botao";

const FORMATOS = [
  ["xlsx", "Folha de cálculo", "Todos os dados, uma linha por moeda"],
  ["pdf", "PDF com fotos", "Uma ficha por moeda, para imprimir"],
  ["zip", "Tudo, com fotos originais", "Ficheiro ZIP, para cópia de segurança"],
];

export function Exportar({ total }: { total: number }) {
  const [aviso, setAviso] = useState(false);

  function exportar(e: FormEvent) {
    e.preventDefault();
    setAviso(true);
  }

  return (
    <form onSubmit={exportar} className="flex flex-1 flex-col desk:flex-none">
      <fieldset>
        <legend className="sr-only">Formato</legend>
        {FORMATOS.map(([valor, nome, descricao], i) => (
          <label key={valor} className="flex cursor-pointer items-center gap-3.5 border-b border-linha py-3.5">
            <input type="radio" name="formato" value={valor} defaultChecked={i === 0} className="size-[22px] flex-none accent-patina" />
            <span>
              <span className="block font-semibold">{nome}</span>
              <span className="block text-sm text-texto-2">{descricao}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <p role="status" className="py-3 text-sm text-texto-2">
        {aviso && "A exportação ainda não está ligada."}
      </p>
      <button type="submit" className={`${botao()} mt-auto desk:mt-0 desk:self-start desk:border-[1.5px] desk:border-borda-campo desk:bg-parede desk:text-tinta desk:hover:bg-feltro`}>
        Exportar {contagem(total)}
      </button>
    </form>
  );
}
