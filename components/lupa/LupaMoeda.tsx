"use client";

import { useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";

import { cn } from "@/lib/utils";
import { Icone } from "./Icone";

type Props = {
  /** Fotos quadradas, recortadas à volta da moeda. */
  frente: string;
  verso?: string | null;
  descricao: string;
};

const AMPLIACAO = 2.1;
const ARO = 8;

/** Lado da moeda em px, conforme a largura do ecrã. */
function lerTamanho() {
  if (window.matchMedia("(min-width: 1280px)").matches) return 440;
  if (window.matchMedia("(min-width: 1100px)").matches) return 340;
  return 240;
}

function ouvirTamanho(avisar: () => void) {
  window.addEventListener("resize", avisar);
  return () => window.removeEventListener("resize", avisar);
}

/** Moeda da ficha: vira entre frente e verso e amplia com a lupa. */
export function LupaMoeda({ frente, verso, descricao }: Props) {
  const tamanho = useSyncExternalStore(ouvirTamanho, lerTamanho, () => 240);
  const lente = Math.round(tamanho * 0.5);
  const [lado, setLado] = useState<"frente" | "verso">("frente");
  const [ligada, setLigada] = useState(true);
  // Posição em fração do lado, para não depender do tamanho.
  const [pos, setPos] = useState({ x: 0.38, y: 0.44 });

  const foto = lado === "verso" && verso ? verso : frente;
  const raio = lente / 2 - ARO;
  const x = pos.x * tamanho;
  const y = pos.y * tamanho;
  const limitar = (v: number) => Math.max(0, Math.min(1, v));

  function mover(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({ x: limitar((e.clientX - r.left) / r.width), y: limitar((e.clientY - r.top) / r.height) });
  }

  function teclas(e: KeyboardEvent) {
    const passo: Record<string, [number, number]> = {
      ArrowLeft: [-0.05, 0],
      ArrowRight: [0.05, 0],
      ArrowUp: [0, -0.05],
      ArrowDown: [0, 0.05],
    };
    const d = passo[e.key];
    if (!ligada || !d) return;
    e.preventDefault();
    setPos((p) => ({ x: limitar(p.x + d[0]), y: limitar(p.y + d[1]) }));
  }

  const botaoLado = "min-h-11 px-[17px] text-[15px] font-semibold aria-pressed:bg-parede disabled:opacity-40";

  return (
    <div className="flex flex-col items-center gap-7">
      <div
        role="group"
        aria-label="Moeda ampliada. As setas movem a lupa."
        tabIndex={0}
        onKeyDown={teclas}
        onPointerMove={mover}
        onPointerDown={mover}
        className="relative m-3.5 rounded-full shadow-[0_0_0_14px_var(--color-cavidade)]"
        style={{ width: tamanho, height: tamanho, touchAction: ligada ? "none" : "auto", cursor: ligada ? "crosshair" : "auto" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={foto} alt={`${descricao}, ${lado}`} draggable={false} className="size-full rounded-full object-cover" />
        {ligada && (
          <div aria-hidden="true" className="pointer-events-none absolute" style={{ left: x - lente / 2, top: y - lente / 2, width: lente, height: lente }}>
            <span
              className="absolute h-[17px] origin-left rotate-45 rounded-full bg-patina"
              style={{ left: lente * 0.86, top: lente * 0.86 - 9, width: lente * 0.55 }}
            />
            <span
              className="absolute inset-0 rounded-full border-patina bg-cavidade bg-no-repeat shadow-[0_6px_18px_rgba(16,60,52,0.35)]"
              style={{
                borderWidth: ARO,
                borderStyle: "solid",
                backgroundImage: `url("${foto}")`,
                backgroundOrigin: "padding-box",
                backgroundSize: `${tamanho * AMPLIACAO}px ${tamanho * AMPLIACAO}px`,
                backgroundPosition: `${raio - x * AMPLIACAO}px ${raio - y * AMPLIACAO}px`,
              }}
            />
          </div>
        )}
      </div>

      <div className="flex gap-2.5">
        <div role="group" aria-label="Lado da moeda" className="flex overflow-hidden rounded-botao border-[1.5px] border-borda-campo">
          <button type="button" aria-pressed={lado === "frente"} onClick={() => setLado("frente")} className={botaoLado}>
            Frente
          </button>
          <button type="button" aria-pressed={lado === "verso"} disabled={!verso} onClick={() => setLado("verso")} className={cn(botaoLado, "border-l-[1.5px] border-borda-campo")}>
            Verso
          </button>
        </div>
        <button
          type="button"
          aria-pressed={ligada}
          onClick={() => setLigada((v) => !v)}
          className="flex min-h-11 items-center gap-2 rounded-botao border-[1.5px] border-borda-campo px-4 text-[15px] font-semibold aria-pressed:bg-parede"
        >
          <Icone nome="procurar" tamanho={18} />
          Lupa
        </button>
      </div>
    </div>
  );
}
