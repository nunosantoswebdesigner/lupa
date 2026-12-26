"use client";

import Link from "next/link";
import { useState } from "react";

import { Icone } from "../Icone";

type Props = { lado: "Frente" | "Verso"; foto: string; disparar: () => void; manual: () => void };

const REDONDO = "flex size-[52px] items-center justify-center rounded-full bg-parede/15 text-parede";

/** Ecrã da câmara no telemóvel. A câmara verdadeira entra na fase das fotos. */
export function Camara({ lado, foto, disparar, manual }: Props) {
  const [flash, setFlash] = useState(false);

  return (
    <div className="flex flex-1 flex-col bg-tinta text-parede">
      <header className="flex items-center justify-between px-3 py-3 pt-[calc(12px+env(safe-area-inset-top))]">
        <Link href="/" aria-label="Fechar" className="flex size-11 items-center justify-center">
          <Icone nome="fechar" />
        </Link>
        <h1 className="titulo text-xl">Nova moeda</h1>
        <button type="button" aria-label="Flash" aria-pressed={flash} onClick={() => setFlash((v) => !v)} className="flex size-11 items-center justify-center rounded-full aria-pressed:bg-patina">
          <Icone nome="flash" />
        </button>
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-6 bg-[#a9b5b1] p-6 text-tinta">
        <div className="flex aspect-square w-full max-w-[310px] items-center justify-center rounded-full border-3 border-dashed border-parede p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto} alt="" className="size-full rounded-full shadow-[0_8px_30px_rgba(20,32,29,0.45)]" />
        </div>
        <p className="font-semibold">Põe {lado === "Frente" ? "a frente" : "o verso"} dentro do círculo</p>
      </div>

      <div className="flex flex-col items-center gap-4 px-6 pt-4 pb-[calc(24px+env(safe-area-inset-bottom))]">
        <p className="flex gap-4 text-[15px] font-semibold">
          {(["Frente", "Verso"] as const).map((l) => (
            <span key={l} aria-current={l === lado ? "step" : undefined} className="border-b-3 border-transparent pb-1.5 aria-[current]:border-foco">
              {l}
            </span>
          ))}
        </p>
        <div className="flex w-full items-center justify-between">
          <label className={`${REDONDO} cursor-pointer focus-within:outline-3 focus-within:outline-foco`}>
            <Icone nome="foto" />
            <input type="file" accept="image/*" aria-label="Escolher da galeria" className="sr-only" onChange={disparar} />
          </label>
          <button type="button" aria-label={`Fotografar ${lado.toLowerCase()}`} onClick={disparar} className="size-[78px] rounded-full border-[5px] border-parede bg-patina" />
          <button type="button" aria-label="Preencher à mão" onClick={manual} className={REDONDO}>
            <Icone nome="editar" />
          </button>
        </div>
      </div>
    </div>
  );
}
