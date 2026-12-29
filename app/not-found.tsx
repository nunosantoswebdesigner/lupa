import type { Metadata } from "next";

import { PaginaErro } from "@/components/lupa/PaginaErro";

export const metadata: Metadata = { title: "Página não encontrada" };

export default function NaoEncontrada() {
  return <PaginaErro titulo="Não encontrei esta página" texto="O endereço pode estar errado, ou a moeda já foi apagada." />;
}
