import type { Metadata } from "next";

import { Exportar } from "@/components/lupa/opcoes/Exportar";
import { Cabecalho } from "@/components/lupa/opcoes/Cabecalho";
import { Topo } from "@/components/lupa/Topo";
import { obterMoedas } from "@/lib/dados";

export const metadata: Metadata = { title: "Exportar coleção" };

export default async function PaginaExportar() {
  const moedas = await obterMoedas();

  return (
    <>
      <Topo titulo="Exportar coleção" voltar="/opcoes" />
      <Cabecalho />
      <div className="flex w-full flex-1 flex-col px-5 pb-4 desk:max-w-xl desk:px-9 desk:py-8">
        <Exportar total={moedas.length} />
      </div>
    </>
  );
}
