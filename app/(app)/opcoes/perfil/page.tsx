import type { Metadata } from "next";

import { Perfil } from "@/components/lupa/opcoes/Perfil";
import { Separadores } from "@/components/lupa/opcoes/Separadores";
import { Topo } from "@/components/lupa/Topo";
import { obterUtilizador } from "@/lib/dados";

export const metadata: Metadata = { title: "Perfil" };

export default async function PaginaPerfil() {
  const utilizador = await obterUtilizador();

  return (
    <>
      <Topo titulo="Perfil" voltar="/opcoes" />
      <Separadores ativo="perfil" />
      <div className="flex w-full flex-1 flex-col px-5 pt-2 pb-4 desk:max-w-xl desk:px-9 desk:py-8">
        <Perfil utilizador={utilizador} />
      </div>
    </>
  );
}
