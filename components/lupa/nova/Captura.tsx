"use client";

import Link from "next/link";

import type { Foto } from "../fotos/useFotos";
import { Icone } from "../Icone";

type Props = {
  fotos: Foto[];
  escolher: (ficheiros: FileList | null, primeiro: number) => void;
  seguir: () => void;
};

const REDONDO = "flex size-[52px] cursor-pointer items-center justify-center rounded-full bg-parede/15 text-parede focus-within:outline-3 focus-within:outline-foco";

/** Frente e depois verso. O botão grande abre a câmara do telemóvel. */
export function Captura({ fotos, escolher, seguir }: Props) {
  const lado = fotos[0].url ? 1 : 0;
  const nome = lado === 0 ? "Frente" : "Verso";
  const completa = fotos[0].url && fotos[1].url;
  const ultima = fotos[1].url ?? fotos[0].url;

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-tinta text-parede">
      <header className="flex items-center justify-between px-3 py-3 pt-[calc(12px+env(safe-area-inset-top))]">
        <Link href="/" aria-label="Fechar" className="flex size-11 items-center justify-center">
          <Icone nome="fechar" />
        </Link>
        <h1 className="titulo text-xl">Nova moeda</h1>
        <span className="size-11" />
      </header>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 bg-[#a9b5b1] p-6 text-tinta">
        <div className="flex aspect-square w-full max-w-[310px] items-center justify-center overflow-hidden rounded-full border-3 border-dashed border-parede p-6">
          {ultima && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={ultima} alt={fotos[1].url ? "Verso" : "Frente"} className="size-full rounded-full object-cover" />
          )}
        </div>
        <p className="text-center font-semibold" aria-live="polite">
          {completa ? "Frente e verso prontos" : `Fotografa ${lado === 0 ? "a frente" : "o verso"}, com a moeda ao centro`}
        </p>
      </div>

      <div className="flex flex-col items-center gap-4 px-6 pt-4 pb-[calc(24px+env(safe-area-inset-bottom))]">
        <p className="flex gap-4 text-[15px] font-semibold">
          {["Frente", "Verso"].map((l, i) => (
            <span key={l} aria-current={i === lado ? "step" : undefined} className="border-b-3 border-transparent pb-1.5 aria-[current]:border-foco">
              {l}
            </span>
          ))}
        </p>
        <div className="flex w-full items-center justify-between">
          <label className={REDONDO}>
            <Icone nome="foto" />
            <input type="file" accept="image/*,.heic" aria-label="Escolher da galeria" className="sr-only" onChange={(e) => escolher(e.target.files, lado)} />
          </label>
          {completa ? (
            <button type="button" aria-label="Continuar" onClick={seguir} className="flex size-[78px] items-center justify-center rounded-full border-[5px] border-parede bg-patina">
              <Icone nome="confirmar" tamanho={30} />
            </button>
          ) : (
            <label className="size-[78px] cursor-pointer rounded-full border-[5px] border-parede bg-patina focus-within:outline-3 focus-within:outline-foco">
              <input
                key={nome}
                type="file"
                accept="image/*"
                capture="environment"
                aria-label={`Fotografar ${nome.toLowerCase()}`}
                className="sr-only"
                onChange={(e) => escolher(e.target.files, lado)}
              />
            </label>
          )}
          <button type="button" aria-label={fotos[0].url ? "Continuar sem mais fotos" : "Preencher à mão"} onClick={seguir} className={REDONDO}>
            <Icone nome={fotos[0].url ? "seguinte" : "editar"} />
          </button>
        </div>
      </div>
    </div>
  );
}
