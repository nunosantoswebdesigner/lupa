"use client";

import { useEffect, useRef, useState } from "react";

import { ESTADOS, NOME_ESTADO, type Album } from "@/lib/dados/tipos";
import { cn } from "@/lib/utils";
import { Bandeira } from "../Bandeira";
import { Icone } from "../Icone";
import { Escolha } from "../Escolha";
import { Filtros } from "./Filtros";
import { useParametros } from "./useParametros";

const FILTROS = ["q", "pais", "album", "de", "ate", "estado", "falta", "ordem"];

type Props = { paises: string[]; anos: number[]; albuns: Album[] };

export function Barra({ paises, anos, albuns }: Props) {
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
  const lista = "min-w-[124px] max-desk:hidden desk:h-[46px]";

  // O ano escolhido aqui é "de" e "até" iguais; no telemóvel também se pode pedir um intervalo.
  const de = atuais.get("de") ?? "";
  const ate = atuais.get("ate") ?? "";
  const intervalo = de !== ate;
  const escolherAno = (valor: string) => {
    if (valor === "intervalo") return;
    mudar((p) => {
      for (const nome of ["de", "ate"]) {
        if (valor) p.set(nome, valor);
        else p.delete(nome);
      }
    });
  };

  const filtrado = FILTROS.some((nome) => atuais.has(nome));

  // Tira os filtros e a pesquisa; a vista (tabuleiro ou lista) fica como está.
  function limpar() {
    clearTimeout(espera.current);
    setTexto("");
    mudar((p) => {
      for (const nome of FILTROS) p.delete(nome);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2 desk:flex-wrap desk:gap-2.5">
        <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-campo border-[1.5px] border-borda-campo px-3 focus-within:outline-3 focus-within:outline-foco desk:h-[46px] desk:w-[200px] desk:flex-none">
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

        <Escolha
          etiqueta="País"
          className={lista}
          valor={pais}
          mudar={(v) => escolher("pais", v)}
          opcoes={[{ valor: "", nome: "Países" }, ...paises.map((p) => ({ valor: p, nome: p, pais: p }))]}
        />
        <Escolha
          etiqueta="Álbum"
          className={lista}
          valor={atuais.get("album") ?? ""}
          mudar={(v) => escolher("album", v)}
          opcoes={[{ valor: "", nome: "Álbuns" }, ...albuns.map((a) => ({ valor: a.id, nome: a.nome, pais: a.pais })), { valor: "sem", nome: "Sem álbum" }]}
        />
        <Escolha
          etiqueta="Ano"
          className={lista}
          valor={intervalo ? "intervalo" : de}
          mudar={escolherAno}
          opcoes={[
            { valor: "", nome: "Anos" },
            ...(intervalo ? [{ valor: "intervalo", nome: `${de || "…"} a ${ate || "…"}` }] : []),
            ...anos.map((a) => ({ valor: String(a), nome: String(a) })),
          ]}
        />
        <Escolha
          etiqueta="Estado"
          className={lista}
          valor={atuais.get("estado") ?? ""}
          mudar={(v) => escolher("estado", v)}
          opcoes={[{ valor: "", nome: "Estados" }, ...ESTADOS.map((e) => ({ valor: e, nome: NOME_ESTADO[e] }))]}
        />

        {filtrado && (
          <button type="button" onClick={limpar} className="flex h-[46px] items-center gap-2 rounded-campo px-3 text-[15px] font-semibold text-patina max-desk:hidden">
            <Icone nome="fechar" tamanho={18} />
            Limpar
          </button>
        )}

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
              "flex min-h-11 flex-none items-center gap-2 rounded-campo border-[1.5px] px-3.5 text-[15px] font-semibold",
              pais === p ? "border-patina bg-feltro" : "border-borda-chip bg-parede",
            )}
          >
            <Bandeira pais={p} />
            {p || "Todas"}
          </button>
        ))}
      </div>
    </div>
  );
}
