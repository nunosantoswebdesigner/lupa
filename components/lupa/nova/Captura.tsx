"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import type { Foto } from "../fotos/useFotos";
import { Icone } from "../Icone";
import { Rodinha } from "../Rodinha";
import { useCamara } from "./useCamara";

type Props = {
  fotos: Foto[];
  escolher: (ficheiros: FileList | File[] | null, primeiro: number) => void;
  seguir: () => void;
};

const REDONDO = "flex size-[52px] cursor-pointer items-center justify-center rounded-full bg-parede/15 text-parede focus-within:outline-3 focus-within:outline-foco";
const DISPARO = "size-[78px] rounded-full border-[5px] border-parede bg-patina";
const LADOS = ["Frente", "Verso"] as const;

/** Frente e depois verso: centra-se a moeda no círculo e o botão grande tira a foto. */
export function Captura({ fotos, escolher, seguir }: Props) {
  const { video, estado, fotografar, zoom, trocarZoom, luz, trocarLuz } = useCamara();
  const [aFotografar, setAFotografar] = useState(false);
  // Tocar em "Frente" ou "Verso" permite repetir esse lado.
  const [repetir, setRepetir] = useState<number | null>(null);
  const lado = repetir ?? (fotos[0].url ? 1 : 0);
  const completa = fotos[0].url && fotos[1].url && repetir === null;

  // Depois do verso avança sozinho, assim que a foto está pronta.
  const avancar = useRef(false);
  useEffect(() => {
    if (avancar.current && fotos[0].url && fotos[1].url) {
      avancar.current = false;
      seguir();
    }
  });

  function juntar(ficheiros: FileList | File[] | null) {
    if (lado === 1) avancar.current = true;
    setRepetir(null);
    escolher(ficheiros, lado);
  }

  async function disparar() {
    setAFotografar(true);
    const foto = await fotografar();
    if (foto) juntar([foto]);
    setAFotografar(false);
  }

  const parada = completa && fotos[1].url;

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-tinta text-parede">
      <header className="flex items-center justify-between px-3 py-3 pt-[calc(12px+env(safe-area-inset-top))]">
        <Link href="/" aria-label="Fechar" className="flex size-11 items-center justify-center">
          <Icone nome="fechar" />
        </Link>
        <h1 className="titulo text-xl">Nova moeda</h1>
        {luz === null ? (
          <span className="size-11" />
        ) : (
          <button type="button" aria-label="Luz" aria-pressed={luz} onClick={trocarLuz} className="flex size-11 items-center justify-center rounded-full aria-pressed:bg-patina">
            <Icone nome="flash" />
          </button>
        )}
      </header>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 bg-[#a9b5b1] p-6 text-tinta">
        <div className="relative aspect-square w-full max-w-[340px] overflow-hidden rounded-full border-3 border-dashed border-parede">
          <video ref={video} muted playsInline autoPlay className="size-full object-cover" />
          {parada && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={parada} alt="Verso" className="absolute inset-0 size-full object-cover" />
          )}
        </div>
        {zoom !== null && !parada && (
          <button type="button" onClick={trocarZoom} aria-label={`Ampliação ${zoom} vezes`} className="min-h-11 rounded-full bg-parede px-4 font-semibold">
            {zoom}x
          </button>
        )}
        <p className="text-center font-semibold" aria-live="polite">
          {completa
            ? "Frente e verso prontos"
            : estado === "sem-camara"
              ? "Não consegui abrir a câmara. Usa o botão para fotografar."
              : `Centra ${lado === 0 ? "a frente" : "o verso"} no círculo, a um palmo de distância`}
        </p>
      </div>

      <div className="flex flex-col items-center gap-4 px-6 pt-4 pb-[calc(24px+env(safe-area-inset-bottom))]">
        <div className="flex gap-4 text-[15px] font-semibold">
          {LADOS.map((l, i) => (
            <button
              key={l}
              type="button"
              aria-current={i === lado ? "step" : undefined}
              onClick={() => (fotos[i].url || i === 0) && setRepetir(i)}
              className="flex min-h-11 items-center gap-1.5 border-b-3 border-transparent aria-[current]:border-foco"
            >
              {fotos[i].url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={fotos[i].url} alt="" className="size-7 rounded-full object-cover" />
              )}
              {l}
            </button>
          ))}
        </div>
        <div className="flex w-full items-center justify-between">
          <label className={REDONDO}>
            <Icone nome="foto" />
            <input type="file" accept="image/*,.heic" aria-label="Escolher da galeria" className="sr-only" onChange={(e) => juntar(e.target.files)} />
          </label>
          {completa ? (
            <button type="button" aria-label="Continuar" onClick={seguir} className={`${DISPARO} flex items-center justify-center`}>
              <Icone nome="confirmar" tamanho={30} />
            </button>
          ) : estado === "sem-camara" ? (
            <label className={`${DISPARO} cursor-pointer focus-within:outline-3 focus-within:outline-foco`}>
              <input key={lado} type="file" accept="image/*" capture="environment" aria-label={`Fotografar ${LADOS[lado].toLowerCase()}`} className="sr-only" onChange={(e) => juntar(e.target.files)} />
            </label>
          ) : (
            <button type="button" aria-label={`Fotografar ${LADOS[lado].toLowerCase()}`} onClick={disparar}
              disabled={estado !== "pronta" || aFotografar}
              className={`${DISPARO} flex items-center justify-center disabled:opacity-70`}
            >
              {(aFotografar || estado === "a-abrir") && <Rodinha />}
            </button>
          )}
          <button type="button" aria-label={fotos[0].url ? "Continuar sem mais fotos" : "Preencher à mão"} onClick={seguir} className={REDONDO}>
            <Icone nome={fotos[0].url ? "seguinte" : "editar"} />
          </button>
        </div>
      </div>
    </div>
  );
}
