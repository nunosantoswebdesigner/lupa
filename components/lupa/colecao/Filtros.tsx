"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useState, type FormEvent } from "react";

import { ORDENS } from "@/lib/dados/filtros";
import { ESTADOS, NOME_ESTADO, type Album } from "@/lib/dados/tipos";
import { botao, campo } from "../botao";
import { Bandeira } from "../Bandeira";
import { Icone } from "../Icone";
import { useParametros } from "./useParametros";

const CAIXA = "size-[22px] accent-patina";
const OPCAO = "flex min-h-[46px] items-center gap-2.5 rounded-botao border-[1.5px] border-borda-chip px-3.5 text-[15px]";
const CHAVES = ["ordem", "de", "ate", "estado", "album", "falta"];

/** Ecrã de filtros do telemóvel. No desktop os filtros estão na barra do topo. */
export function Filtros({ albuns }: { albuns: Album[] }) {
  const { atuais, mudar } = useParametros();
  const [aberto, setAberto] = useState(false);

  function aplicar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    mudar((p) => {
      for (const chave of CHAVES) p.delete(chave);
      for (const [chave, valor] of dados) {
        if (typeof valor === "string" && valor && valor !== "recentes") p.append(chave, valor);
      }
    });
    setAberto(false);
  }

  return (
    <Dialog.Root open={aberto} onOpenChange={setAberto}>
      <Dialog.Trigger
        aria-label="Filtrar e ordenar"
        className="flex size-12 flex-none items-center justify-center rounded-botao border-[1.5px] border-borda-campo desk:hidden"
      >
        <Icone nome="filtrar" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Popup className="fixed inset-0 z-40 flex flex-col bg-parede">
          <header className="flex items-center gap-2 px-3 pt-[calc(16px+env(safe-area-inset-top))] pb-3">
            <Dialog.Close aria-label="Voltar" className="flex size-11 items-center justify-center rounded-full">
              <Icone nome="voltar" />
            </Dialog.Close>
            <Dialog.Title className="titulo text-xl">Filtrar e ordenar</Dialog.Title>
          </header>

          <form onSubmit={aplicar} onReset={(e) => {
              e.preventDefault();
              mudar((p) => {
                for (const chave of CHAVES) p.delete(chave);
              });
              setAberto(false);
            }} className="flex min-h-0 flex-1 flex-col">
            <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 pt-1 pb-5">
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Ordenar por
                <select name="ordem" defaultValue={atuais.get("ordem") ?? "recentes"} className={campo}>
                  {ORDENS.map(([valor, nome]) => (
                    <option key={valor} value={valor}>
                      {nome}
                    </option>
                  ))}
                </select>
              </label>

              <fieldset>
                <legend className="mb-2 font-semibold">Ano</legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {([["de", "De"], ["ate", "Até"]] as const).map(([nome, etiqueta]) => (
                    <label key={nome} className="flex flex-col gap-1.5 text-sm font-semibold">
                      {etiqueta}
                      <input name={nome} inputMode="numeric" defaultValue={atuais.get(nome) ?? ""} className={campo} />
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="mb-2 font-semibold">Onde está</legend>
                <div className="flex flex-wrap gap-2">
                  {[...albuns, { id: "sem", nome: "Sem álbum", pais: null }].map((a) => (
                    <label key={a.id} className={OPCAO}>
                      <input type="checkbox" name="album" value={a.id} defaultChecked={atuais.getAll("album").includes(a.id)} className={CAIXA} />
                      <Bandeira pais={a.pais} />
                      {a.nome}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="mb-2 font-semibold">Estado de conservação</legend>
                <div className="flex flex-wrap gap-2">
                  {ESTADOS.map((estado) => (
                    <label key={estado} className={OPCAO}>
                      <input type="checkbox" name="estado" value={estado} defaultChecked={atuais.getAll("estado").includes(estado)} className={CAIXA} />
                      {NOME_ESTADO[estado]}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="flex min-h-11 items-center justify-between gap-3">
                Só as que têm dados em falta
                <input type="checkbox" name="falta" value="dados" defaultChecked={atuais.get("falta") === "dados"} className={CAIXA} />
              </label>
            </div>

            <div className="flex gap-2.5 border-t border-linha px-5 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))]">
              <button type="reset" className={botao({ tipo: "secundario" })}>
                Limpar
              </button>
              <button type="submit" className={`${botao()} flex-1`}>
                Aplicar filtros
              </button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
