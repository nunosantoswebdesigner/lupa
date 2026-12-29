"use client";

import "./globals.css";

import { PaginaErro } from "@/components/lupa/PaginaErro";

/** Último recurso: quando falha a própria moldura da app. */
export default function ErroGeral() {
  return (
    <html lang="pt-PT">
      <body className="flex min-h-dvh flex-col">
        <PaginaErro titulo="Algo correu mal" texto="Não foi culpa tua. O que já estava guardado continua guardado." />
      </body>
    </html>
  );
}
