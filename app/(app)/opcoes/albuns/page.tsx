import type { Metadata } from "next";
import Link from "next/link";

import { botao } from "@/components/lupa/botao";
import { Icone } from "@/components/lupa/Icone";
import { EditarAlbum } from "@/components/lupa/opcoes/EditarAlbum";
import { Separadores } from "@/components/lupa/opcoes/Separadores";
import { PaginaAlbum } from "@/components/lupa/PaginaAlbum";
import { Topo } from "@/components/lupa/Topo";
import { obterAlbuns, obterMoedas } from "@/lib/dados";
import { um, type Parametros } from "@/lib/dados/filtros";
import { contagem } from "@/lib/dados/formatar";
import { lugaresDaPagina, totalPaginas } from "@/lib/paginacao-album";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Álbuns e secções" };

export default async function Albuns({ searchParams }: { searchParams: Promise<Parametros> }) {
  const parametros = await searchParams;
  const [albuns, todas] = await Promise.all([obterAlbuns(), obterMoedas()]);

  // Só em desenvolvimento: ?exemplo=cheio repete as moedas para se verem várias páginas.
  const cheio = process.env.NODE_ENV !== "production" && um(parametros.exemplo) === "cheio";
  const moedas = cheio ? Array.from({ length: 8 }, (_, i) => todas.map((m) => ({ ...m, id: `${m.id}-${i}` }))).flat() : todas;

  const escolhido = albuns.find((a) => a.id === um(parametros.album)) ?? albuns[0];
  const doAlbum = (id: string) =>
    moedas.filter((m) => m.albumId === id).sort((a, b) => a.criadoEm.localeCompare(b.criadoEm) || a.id.localeCompare(b.id));
  const conteudo = escolhido ? doAlbum(escolhido.id) : [];
  const total = totalPaginas(conteudo.length);
  // Abre na última página, onde entram as moedas novas.
  const pedida = Number.parseInt(um(parametros.pagina), 10);
  const pagina = Number.isNaN(pedida) ? total : Math.max(1, Math.min(total, pedida));
  const semAlbum = moedas.filter((m) => !m.albumId).length;

  const endereco = (album: string, p?: number) =>
    `/opcoes/albuns?album=${album}${p ? `&pagina=${p}` : ""}${cheio ? "&exemplo=cheio" : ""}`;

  // No desktop vê-se o álbum aberto: duas páginas.
  const esquerda = pagina % 2 === 0 ? pagina - 1 : pagina;
  const direita = esquerda < total ? esquerda + 1 : null;

  const seta = (destino: number | null, nome: "voltar" | "seguinte", etiqueta: string) =>
    destino ? (
      <Link href={endereco(escolhido.id, destino)} scroll={false} aria-label={etiqueta} className="flex size-11 items-center justify-center rounded-full">
        <Icone nome={nome} />
      </Link>
    ) : (
      <span className="flex size-11 items-center justify-center opacity-35">
        <Icone nome={nome} />
      </span>
    );

  return (
    <>
      <Topo
        titulo="Álbuns e secções"
        voltar="/opcoes"
        acao={
          <EditarAlbum etiqueta="Adicionar álbum ou secção" classeBotao="flex size-11 items-center justify-center rounded-full">
            <Icone nome="adicionar" />
          </EditarAlbum>
        }
      />
      <Separadores ativo="albuns" />

      <div className="flex flex-1 flex-col min-[1100px]:grid min-[1100px]:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div className="flex flex-col gap-1.5 px-5 pb-4 desk:px-9 desk:py-6">
          <ul className="flex flex-col gap-1">
            {albuns.map((a) => {
              const n = doAlbum(a.id).length;
              const ativo = a.id === escolhido?.id;
              return (
                <li key={a.id} className={cn("flex items-center rounded-botao", ativo && "bg-feltro")}>
                  <Link href={endereco(a.id)} scroll={false} aria-current={ativo ? "true" : undefined} className="flex min-h-13 min-w-0 flex-1 items-center justify-between gap-3 px-3.5">
                    <span className="truncate font-semibold">{a.nome}</span>
                    <span className="flex-none text-sm">
                      {contagem(n)}, {totalPaginas(n)} {totalPaginas(n) === 1 ? "página" : "páginas"}
                    </span>
                  </Link>
                  {ativo && (
                    <EditarAlbum key={a.id} album={a} moedas={n} etiqueta={`Editar ${a.nome}`} classeBotao="flex size-11 flex-none items-center justify-center rounded-full">
                      <Icone nome="editar" tamanho={20} />
                    </EditarAlbum>
                  )}
                </li>
              );
            })}
          </ul>
          {semAlbum > 0 && (
            <Link href="/colecao?album=sem" className="flex min-h-11 items-center px-3.5 font-semibold text-patina underline desk:px-0">
              {contagem(semAlbum)} ainda sem álbum
            </Link>
          )}
          <div className="pt-3 max-desk:hidden">
            <EditarAlbum classeBotao={botao({ tipo: "secundario" })}>
              <Icone nome="adicionar" tamanho={20} />
              Adicionar álbum ou secção
            </EditarAlbum>
          </div>
        </div>

        {escolhido && (
          <section aria-label={`Páginas de ${escolhido.nome}`} className="flex flex-1 flex-col items-center gap-3 bg-feltro px-5 py-4 desk:px-9 desk:py-6">
            <div className="flex w-full max-w-sm items-center justify-between desk:hidden">
              {seta(pagina > 1 ? pagina - 1 : null, "voltar", "Página anterior")}
              <h2 className="titulo text-lg">
                {escolhido.nome}, página {pagina} de {total}
              </h2>
              {seta(pagina < total ? pagina + 1 : null, "seguinte", "Página seguinte")}
            </div>
            <PaginaAlbum lugares={lugaresDaPagina(conteudo, pagina)} className="max-w-[320px] desk:hidden" />

            <div className="flex w-full max-w-[720px] items-center justify-between max-desk:hidden">
              {seta(esquerda > 1 ? esquerda - 1 : null, "voltar", "Páginas anteriores")}
              <h2 className="titulo text-2xl">
                {escolhido.nome}, {direita ? `páginas ${esquerda} e ${direita}` : `página ${esquerda}`} de {total}
              </h2>
              {seta((direita ?? esquerda) < total ? (direita ?? esquerda) + 1 : null, "seguinte", "Páginas seguintes")}
            </div>
            <div className="flex w-full max-w-[720px] justify-center gap-6 max-desk:hidden">
              {[esquerda, direita].map(
                (p) =>
                  p && (
                    <figure key={p} className="w-full max-w-[345px] rounded-[4px] bg-parede pb-4 text-center">
                      <PaginaAlbum lugares={lugaresDaPagina(conteudo, p)} />
                      <figcaption>Página {p}</figcaption>
                    </figure>
                  ),
              )}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
