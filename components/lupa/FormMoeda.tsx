"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";

import { ano } from "@/lib/dados/formatar";
import { destino, paises, POR_ALBUM } from "@/lib/dados/albuns";
import type { Album, Moeda } from "@/lib/dados/tipos";
import { CAMPOS_LIDOS, type CampoLido, type Leitura } from "@/lib/ia/tipos";
import { cn } from "@/lib/utils";
import { botao, campo } from "./botao";
import { Cavidade } from "./Cavidade";
import type { Foto } from "./fotos/useFotos";
import { Escolha } from "./Escolha";
import { Icone } from "./Icone";
import { Rodinha } from "./Rodinha";
import { SeletorEstado } from "./SeletorEstado";

type Props = {
  titulo: string;
  moeda?: Moeda;
  albuns: Album[];
  fotos: Foto[];
  escolher: (ficheiros: FileList | null, primeiro: number) => void;
  voltar: { href: string } | { acao: () => void };
  botaoGuardar: string;
  guardar: (dados: FormData) => Promise<{ erro: string } | void>;
  /** Sugestões da IA: só preenchem os campos que estão vazios. */
  leitura?: Leitura | null;
  /** Aparece por cima dos campos: resultado da leitura e avisos. */
  aviso?: ReactNode;
  /** Por baixo das fotos. */
  accaoFotos?: ReactNode;
  aoMudar?: (dados: FormData) => void;
};

const ETIQUETA = "flex flex-col gap-1.5 text-sm font-semibold";
const LADOS = ["Frente", "Verso"] as const;

/** Ficha editável, com as duas fotos. Serve para criar e para editar. */
export function FormMoeda({ titulo, moeda, albuns, fotos, escolher, voltar, botaoGuardar, guardar, leitura, aviso, accaoFotos, aoMudar }: Props) {
  const [erro, setErro] = useState("");
  const [aGuardar, iniciar] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const [pais, setPais] = useState(moeda?.pais ?? "");
  const [album, setAlbum] = useState(moeda?.albumId ?? "auto");
  const onde = album === "auto" && pais.trim() ? destino(albuns, pais) : null;

  useEffect(() => {
    if (!leitura || !form.current) return;
    for (const nome of CAMPOS_LIDOS) {
      const el = form.current.elements.namedItem(nome) as HTMLInputElement;
      if (!el.value) el.value = leitura[nome].valor;
    }
    const dados = new FormData(form.current);
    setPais(String(dados.get("pais") ?? ""));
    aoMudar?.(dados);
    // Só quando chega uma leitura nova.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leitura]);

  const nota = (nome: CampoLido) =>
    leitura?.legivel && leitura[nome].nota && (
      <span className={cn("text-sm font-normal", leitura[nome].duvida ? "text-aviso" : "text-texto-2")}>
        {leitura[nome].duvida && "Confirma: "}
        {leitura[nome].nota}
      </span>
    );

  function submeter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    fotos.forEach((f, i) => {
      const lado = LADOS[i].toLowerCase();
      if (f.ficheiro) dados.set(lado, f.ficheiro);
      if (f.caixa) dados.set(`caixa-${lado}`, JSON.stringify(f.caixa));
    });
    setErro("");
    iniciar(async () => {
      const r = await guardar(dados);
      if (r?.erro) setErro(r.erro);
    });
  }

  const redondo = "flex size-11 items-center justify-center rounded-full";

  return (
    // No telemóvel ocupa o ecrã todo, sem o menu.
    <form
      ref={form}
      onSubmit={submeter}
      onInput={(e) => {
        const dados = new FormData(e.currentTarget);
        setPais(String(dados.get("pais") ?? ""));
        aoMudar?.(dados);
      }}
      className="flex flex-col bg-parede max-desk:fixed max-desk:inset-0 max-desk:z-30 max-desk:overflow-y-auto desk:min-h-dvh min-[1100px]:grid min-[1100px]:grid-cols-2"
    >
      <header className="flex items-center gap-2 px-3 pt-[calc(16px+env(safe-area-inset-top))] pb-3 desk:hidden">
        {"href" in voltar ? (
          <Link href={voltar.href} aria-label="Voltar" className={redondo}>
            <Icone nome="voltar" />
          </Link>
        ) : (
          <button type="button" onClick={voltar.acao} aria-label="Voltar" className={redondo}>
            <Icone nome="voltar" />
          </button>
        )}
        <p className="titulo text-xl">{titulo}</p>
      </header>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          escolher(e.dataTransfer.files, 0);
        }}
        className="flex flex-col gap-7 bg-feltro px-5 py-4 desk:p-8"
      >
        <h1 className="titulo text-[38px] max-desk:hidden">{titulo}</h1>
        <div className="grid grid-cols-2 gap-4 desk:gap-6">
          {LADOS.map((lado, i) => (
            <div key={lado} className="flex flex-col items-center gap-2 desk:gap-3">
              <div className="w-full max-w-28 desk:max-w-[250px]">
                <Cavidade foto={fotos[i].recorte ?? fotos[i].url} descricao={lado} />
              </div>
              <span className="font-semibold">{lado}</span>
              <label className={cn(botao({ tipo: "secundario" }), "min-h-11 cursor-pointer px-4 focus-within:outline-3 focus-within:outline-foco")}>
                {fotos[i].url ? "Trocar foto" : "Juntar foto"}
                <input type="file" accept="image/*,.heic" aria-label={`Foto: ${lado}`} className="sr-only" onChange={(e) => escolher(e.target.files, i)} />
              </label>
            </div>
          ))}
        </div>
        {accaoFotos}
        <label className="flex min-h-48 flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-botao border-2 border-dashed border-patina/60 p-6 text-center focus-within:outline-3 focus-within:outline-foco max-desk:hidden">
          <Icone nome="foto" />
          <span className="font-semibold">Larga aqui as fotos ou escolhe do computador</span>
          <span className="text-[15px]">Duas fotos, frente e verso. JPG, PNG ou HEIC.</span>
          <input type="file" accept="image/*,.heic" multiple className="sr-only" onChange={(e) => escolher(e.target.files, 0)} />
        </label>
      </div>

      <div className="flex flex-1 flex-col">
        <div className="flex flex-col gap-4 px-5 pt-4 pb-6 desk:grid desk:grid-cols-3 desk:content-start desk:gap-x-3.5 desk:gap-y-[18px] desk:p-8 [&>*]:min-w-0">
          {aviso && <div className="flex flex-col gap-3 border-b border-linha pb-4 desk:col-span-3">{aviso}</div>}
          <label className={`${ETIQUETA} desk:order-4 desk:col-span-3 desk:border-t desk:border-linha desk:pt-[18px]`}>
            Nome
            <input name="nome" defaultValue={moeda?.nome} maxLength={200} className={campo} />
              {nota("nome")}
          </label>
          <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-3.5 desk:contents">
            <label className={`${ETIQUETA} desk:order-1`}>
              País
              <input name="pais" list="paises" defaultValue={moeda?.pais ?? ""} className={campo} />
              <datalist id="paises">
                {paises(albuns).map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
              {nota("pais")}
            </label>
            <label className={`${ETIQUETA} desk:order-3`}>
              Ano
              <input name="ano" defaultValue={moeda ? ano(moeda) : ""} className={campo} />
              {nota("ano")}
            </label>
          </div>
          <label className={`${ETIQUETA} desk:order-2`}>
            Valor facial
            <input name="valorFacial" defaultValue={moeda?.valorFacial ?? ""} className={campo} />
              {nota("valorFacial")}
          </label>
          <div className="desk:order-5 desk:col-span-3">
            <SeletorEstado inicial={moeda?.estado ?? null} />
          </div>
          <div className={`${ETIQUETA} desk:order-6 desk:col-span-3`}>
            Álbum
            <Escolha
              etiqueta="Álbum"
              name="album"
              className="w-full"
              valor={album}
              mudar={setAlbum}
              opcoes={[
                { valor: "auto", nome: "Automático, pelo país", pais: album === "auto" ? pais : null },
                ...albuns.map((a) => {
                  const cheio = a.moedas >= POR_ALBUM;
                  return { valor: a.id, nome: cheio ? `${a.nome} (cheio)` : a.nome, pais: a.pais, desligada: cheio && a.id !== moeda?.albumId };
                }),
                { valor: "sem", nome: "Sem álbum" },
              ]}
            />
            {album === "auto" && (
              <span className="text-sm font-normal text-texto-2">
                {!onde ? "Escreve o país. Sem país, fica sem álbum." : onde.album ? `Vai para ${onde.album.nome}.` : `Vai criar o álbum ${pais.trim()} ${onde.numero}.`}
              </span>
            )}
          </div>
          <label className={`${ETIQUETA} desk:order-7 desk:col-span-3`}>
            Notas
            <textarea name="notas" rows={3} maxLength={2000} defaultValue={moeda?.notas ?? ""} className={`${campo} h-auto py-2`} />
          </label>
        </div>

        <div className="sticky bottom-0 mt-auto flex flex-col gap-2 border-t border-linha bg-parede px-5 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))] desk:static desk:border-0 desk:px-8 desk:pb-8">
          <p role="alert" className="text-sm font-semibold text-cobre empty:hidden">
            {erro}
          </p>
          <div className="flex gap-2.5">
            <button type="submit" disabled={aGuardar} className={cn(botao(), "max-desk:flex-1")}>
              {aGuardar && <Rodinha />}
              {aGuardar ? "A guardar..." : botaoGuardar}
            </button>
            {"href" in voltar && (
              <Link href={voltar.href} className={cn(botao({ tipo: "secundario" }), "max-desk:hidden")}>
                Cancelar
              </Link>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
