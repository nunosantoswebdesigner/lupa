"use client";

import { useEffect, useRef, useState } from "react";

import { ESTADOS, NOME_ESTADO, type Album } from "@/lib/dados/tipos";
import { cn } from "@/lib/utils";
import { Icone } from "../Icone";
import { campo } from "../botao";
import { Filtros } from "./Filtros";
import { useParametros } from "./useParametros";

type Props = { paises: string[]; albuns: Album[] };

export function Barra({ paises, albuns }: Props) {
  const { atuais, mudar } = useParametros();
  const [texto, setTexto] = useState(atuais.get("q") ?? "");
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(espera.current), []);

  // Quando o endereço muda por fora (botão voltar, "Limpar filtros"), a caixa acompanha.
  const q = atuais.get("q") ?? "";
  const [anterior, setAnterior] = useState(q);
  if (q !== anterior) {
    setAnterior(q);
    if (q !== texto.trim()) setTexto(q);
  }

  function procurar(valor: string) {
    setTexto(valor);
    clearTimeout(espera.current);
    espera.current = setTimeout(() => {
      mudar((p) => (valor.trim() ? p.set("q", valor.trim()) : p.delete("q")));
    }, 250);
  }

  const escolher = (nome: string, valor: string) =>
    mudar((p) => {
      p.delete(nome);
      if (valor) p.set(nome, valor);
    });

  const pais = atuais.get("pais") ?? "";
  const vista = atuais.get("vista") === "lista" ? "lista" : "tabuleiro";
  const lista = (nome: string) => cn(campo, "w-auto max-desk:hidden desk:h-[46px]", !nome && "text-tinta");

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2 desk:flex-wrap desk:gap-2.5">
        <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-campo border-[1.5px] border-borda-campo px-3 focus-within:outline-3 focus-within:outline-foco desk:h-[46px] desk:basis-[220px]">
          <Icone nome="procurar" tamanho={18} />
          <input
            type="search"
            aria-label="Procurar"
            placeholder="Valor, ano ou país"
            value={texto}
            onChange={(e) => procurar(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-base outline-none"
          />
        </label>

        <Filtros albuns={albuns} />

        <select aria-label="País" className={lista(pais)} value={pais} onChange={(e) => escolher("pais", e.target.value)}>
          <option value="">Todos os países</option>
          {paises.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <select aria-label="Estado" className={lista("")} value={atuais.get("estado") ?? ""} onChange={(e) => escolher("estado", e.target.value)}>
          <option value="">Todos os estados</option>
          {ESTADOS.map((e) => (
            <option key={e} value={e}>
              {NOME_ESTADO[e]}
            </option>
          ))}
        </select>
        <select aria-label="Álbum ou secção" className={lista("")} value={atuais.get("album") ?? ""} onChange={(e) => escolher("album", e.target.value)}>
          <option value="">Todos os álbuns</option>
          {albuns.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nome}
            </option>
          ))}
          <option value="sem">Sem álbum</option>
        </select>

        <div role="group" aria-label="Vista" className="flex max-desk:hidden">
          {(["tabuleiro", "lista"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={vista === v}
              onClick={() => escolher("vista", v === "lista" ? "lista" : "")}
              className={cn(
                "flex min-h-[46px] items-center gap-2 border-[1.5px] border-borda-campo px-3.5 text-[15px] font-semibold",
                v === "tabuleiro" ? "rounded-l-campo" : "rounded-r-campo border-l-0",
                vista === v && "bg-feltro",
              )}
            >
              <Icone nome={v === "tabuleiro" ? "colecao" : "lista"} tamanho={18} />
              {v === "tabuleiro" ? "Tabuleiro" : "Lista"}
            </button>
          ))}
        </div>
      </div>

      <div role="group" aria-label="País" className="-mx-5 flex gap-2 overflow-x-auto px-5 py-0.5 [scrollbar-width:none] desk:hidden">
        {["", ...paises].map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={pais === p}
            onClick={() => escolher("pais", p)}
            className={cn(
              "min-h-11 flex-none rounded-campo border-[1.5px] px-3.5 text-[15px] font-semibold",
              pais === p ? "border-patina bg-feltro" : "border-borda-chip bg-parede",
            )}
          >
            {p || "Todas"}
          </button>
        ))}
      </div>
    </div>
  );
}
