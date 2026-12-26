import type { Metadata } from "next";

import { Entrada } from "@/components/lupa/entrada/Entrada";
import { Mosaico } from "@/components/lupa/entrada/Mosaico";

export const metadata: Metadata = { title: "Entrar" };

export default function Entrar() {
  return (
    <div className="flex min-h-dvh flex-col desk:grid desk:grid-cols-[minmax(0,1fr)_400px]">
      <Mosaico />
      <main className="flex flex-col gap-4 px-6 pt-[26px] pb-[calc(28px+env(safe-area-inset-bottom))] desk:justify-center desk:px-14">
        <h1 className="titulo text-[44px] tracking-[-0.03em] desk:text-6xl">Lupa</h1>
        <Entrada />
      </main>
    </div>
  );
}
