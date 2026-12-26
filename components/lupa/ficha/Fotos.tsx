"use client";

import { useState, type ChangeEvent, type DragEvent } from "react";

import { botao } from "../botao";
import { Cavidade } from "../Cavidade";
import { Icone } from "../Icone";

const LADOS = ["Frente", "Verso"] as const;

/** Fotos no ecrã de editar (desktop). Nesta fase só mostra a escolha, não envia nada. */
export function Fotos({ frente, verso }: { frente: string | null; verso: string | null }) {
  const [fotos, setFotos] = useState([frente, verso]);

  function usar(ficheiros: FileList | null, primeiro: number) {
    const imagens = [...(ficheiros ?? [])].filter((f) => f.type.startsWith("image/")).slice(0, 2 - primeiro);
    setFotos((atuais) => atuais.map((foto, i) => (imagens[i - primeiro] ? URL.createObjectURL(imagens[i - primeiro]) : foto)));
  }

  const escolher = (primeiro: number) => (e: ChangeEvent<HTMLInputElement>) => usar(e.target.files, primeiro);

  function largar(e: DragEvent) {
    e.preventDefault();
    usar(e.dataTransfer.files, 0);
  }

  return (
    <div className="flex flex-1 flex-col gap-7">
      <div className="grid grid-cols-2 gap-6">
        {LADOS.map((lado, i) => (
          <div key={lado} className="flex flex-col items-center gap-3">
            <Cavidade foto={fotos[i]} descricao={lado} className="max-w-[250px]" />
            <span className="font-semibold">{lado}</span>
            <label className={`${botao({ tipo: "secundario" })} min-h-11 cursor-pointer px-4 focus-within:outline-3 focus-within:outline-foco`}>
              Trocar foto
              <input type="file" accept="image/*" aria-label={`Trocar foto: ${lado}`} className="sr-only" onChange={escolher(i)} />
            </label>
          </div>
        ))}
      </div>

      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={largar}
        className="flex min-h-48 flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-botao border-2 border-dashed border-patina/60 p-6 text-center focus-within:outline-3 focus-within:outline-foco"
      >
        <Icone nome="foto" />
        <span className="font-semibold">Larga aqui as fotos ou escolhe do computador</span>
        <span className="text-[15px]">Duas fotos, frente e verso. JPG, PNG ou HEIC.</span>
        <input type="file" accept="image/*,.heic" multiple className="sr-only" onChange={escolher(0)} />
      </label>
    </div>
  );
}
