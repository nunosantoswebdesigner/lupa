import type { Metadata } from "next";
import Link from "next/link";

import { Icone, type NomeIcone } from "@/components/lupa/Icone";
import { Exportar } from "@/components/lupa/opcoes/Exportar";
import { Avatar, Perfil } from "@/components/lupa/opcoes/Perfil";
import { Sair } from "@/components/lupa/opcoes/Sair";
import { Separadores } from "@/components/lupa/opcoes/Separadores";
import { obterAlbuns, obterMoedas, obterUtilizador } from "@/lib/dados";

export const metadata: Metadata = { title: "Opções" };

export default async function Opcoes() {
  const [utilizador, albuns, moedas] = await Promise.all([obterUtilizador(), obterAlbuns(), obterMoedas()]);
  const nAlbuns = albuns.filter((a) => a.tipo === "album").length;
  const nSeccoes = albuns.length - nAlbuns;
  const resumo = `${nAlbuns} ${nAlbuns === 1 ? "álbum" : "álbuns"} e ${nSeccoes} ${nSeccoes === 1 ? "secção" : "secções"}`;

  const linhas: [string, NomeIcone, string, string][] = [
    ["/opcoes/albuns", "album", "Álbuns e secções", resumo],
    ["/opcoes/exportar", "exportar", "Exportar coleção", "Folha de cálculo ou PDF com fotos"],
  ];

  return (
    <>
      {/* Telemóvel: lista. */}
      <div className="desk:hidden">
        <h1 className="titulo px-5 pt-5 pb-4 text-[32px]">Opções</h1>
        <Link href="/opcoes/perfil" className="flex items-center gap-3.5 bg-feltro px-5 py-[18px]">
          <Avatar nome={utilizador.nome} className="size-14 text-2xl" />
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-semibold">{utilizador.nome}</span>
            <span className="block truncate">{utilizador.email}</span>
          </span>
          <Icone nome="editar" titulo="Editar perfil" />
        </Link>
        <ul className="px-5 pt-3 pb-6">
          {linhas.map(([href, icone, nome, descricao]) => (
            <li key={href} className="border-b border-linha">
              <Link href={href} className="flex items-center gap-3.5 py-3.5">
                <Icone nome={icone} className="text-patina" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{nome}</span>
                  <span className="block text-sm text-texto-2">{descricao}</span>
                </span>
                <Icone nome="seguinte" tamanho={20} />
              </Link>
            </li>
          ))}
          <li className="pt-5">
            <Sair />
          </li>
        </ul>
      </div>

      {/* Desktop: perfil e exportar lado a lado. */}
      <div className="max-desk:hidden">
        <Separadores ativo="perfil" />
        <div className="grid gap-16 px-9 py-8 min-[1100px]:grid-cols-2">
          <section className="flex flex-col gap-5">
            <h2 className="titulo text-xl">Perfil</h2>
            <Perfil utilizador={utilizador} />
            <Sair />
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="titulo text-xl">Exportar coleção</h2>
            <Exportar total={moedas.length} />
          </section>
        </div>
      </div>
    </>
  );
}
