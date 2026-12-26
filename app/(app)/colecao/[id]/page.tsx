import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { botao } from "@/components/lupa/botao";
import { Apagar } from "@/components/lupa/ficha/Apagar";
import { MiniPagina } from "@/components/lupa/ficha/MiniPagina";
import { Icone } from "@/components/lupa/Icone";
import { LupaMoeda } from "@/components/lupa/LupaMoeda";
import { obterAlbuns, obterMoedas } from "@/lib/dados";
import { ano, rotulo } from "@/lib/dados/formatar";
import { posicaoNoAlbum } from "@/lib/dados/posicao";
import { DESCRICAO_ESTADO, NOME_ESTADO } from "@/lib/dados/tipos";

export const metadata: Metadata = { title: "Ficha da moeda" };

async function apagar() {
  "use server";
  // Fase de layout: nada é apagado.
  redirect("/colecao");
}

export default async function Ficha({ params }: PageProps<"/colecao/[id]">) {
  const { id } = await params;
  const [moedas, albuns] = await Promise.all([obterMoedas(), obterAlbuns()]);
  const moeda = moedas.find((m) => m.id === id);
  if (!moeda) notFound();

  const album = albuns.find((a) => a.id === moeda.albumId);
  const posicao = posicaoNoAlbum(moedas, moeda);
  const estado = moeda.estado && `${NOME_ESTADO[moeda.estado]}, ${DESCRICAO_ESTADO[moeda.estado].split(":")[0].toLowerCase()}`;
  const titulo = `Apagar ${rotulo(moeda)}${ano(moeda) ? ` de ${ano(moeda)}` : ""}?`;
  const fotos = moeda.fotoFrente && moeda.fotoVerso ? "A ficha e as duas fotos são apagadas." : "A ficha e a foto são apagadas.";
  const aviso = album ? `${fotos} As moedas seguintes em ${album.nome} avançam um lugar.` : fotos;

  const linhas = [
    ["País", moeda.pais],
    ["Ano", ano(moeda)],
    ["Valor facial", moeda.valorFacial],
    ["Estado", estado],
  ];

  return (
    <div className="flex flex-1 flex-col desk:grid desk:grid-cols-[minmax(0,1fr)_minmax(320px,470px)]">
      <div className="relative flex flex-col items-center bg-feltro px-5 pt-16 pb-5 desk:min-h-dvh desk:justify-center desk:py-16">
        <Link href="/colecao" aria-label="Voltar à coleção" className="absolute top-3 left-3 flex min-h-11 min-w-11 items-center justify-center gap-2 font-semibold desk:top-6 desk:left-9">
          <Icone nome="voltar" tamanho={20} />
          <span className="max-desk:hidden">Coleção</span>
        </Link>
        {moeda.fotoFrente && <LupaMoeda key={moeda.id} frente={moeda.fotoFrente} verso={moeda.fotoVerso} descricao={moeda.nome} />}
      </div>

      <div className="flex flex-col px-5 py-5 desk:px-10 desk:py-11">
        <h1 className="titulo text-[28px] desk:text-[44px]">{moeda.nome}</h1>
        <dl className="mt-3 desk:mt-6">
          {linhas.map(([nome, valor]) => (
            <div key={nome} className="flex justify-between gap-4 border-b border-linha py-3">
              <dt className="text-texto-2">{nome}</dt>
              <dd className="text-right font-semibold">{valor || "Por preencher"}</dd>
            </div>
          ))}
        </dl>

        <div className="flex items-center justify-between gap-4 py-5">
          <p>
            <span className="block text-texto-2">Guardada em</span>
            <span className="font-semibold">{album && posicao ? `${album.nome}, página ${posicao.pagina}` : "Sem álbum"}</span>
          </p>
          {posicao && <MiniPagina lugares={posicao.lugares} lugar={posicao.lugar} />}
        </div>

        {moeda.notas && (
          <section className="flex flex-col gap-1">
            <h2 className="titulo text-xl">Notas</h2>
            <p>{moeda.notas}</p>
          </section>
        )}

        {/* No telemóvel os dois ícones ficam no topo, sobre o feltro. */}
        <div className="absolute top-3 right-3 flex gap-1 desk:static desk:mt-auto desk:gap-2.5 desk:pt-6">
          <Link href={`/colecao/${moeda.id}/editar`} aria-label="Editar moeda" className="flex size-11 items-center justify-center rounded-full desk:hidden">
            <Icone nome="editar" tamanho={22} />
          </Link>
          <Link href={`/colecao/${moeda.id}/editar`} className={`${botao()} max-desk:hidden`}>
            <Icone nome="editar" tamanho={18} />
            Editar
          </Link>
          <Apagar titulo={titulo} aviso={aviso} acao={apagar} />
        </div>
      </div>
    </div>
  );
}
