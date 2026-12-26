import type { Metadata } from "next";
import Link from "next/link";

import { botao } from "@/components/lupa/botao";
import { Cavidade } from "@/components/lupa/Cavidade";
import { Barra } from "@/components/lupa/colecao/Barra";
import { Escolher } from "@/components/lupa/colecao/Escolher";
import { Icone } from "@/components/lupa/Icone";
import { obterAlbuns, obterMoedas } from "@/lib/dados";
import { filtrar, um, type Parametros } from "@/lib/dados/filtros";
import { ano, contagem, paisEAno, rotulo } from "@/lib/dados/formatar";
import { NOME_ESTADO, type Moeda } from "@/lib/dados/tipos";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Coleção" };

export default async function Colecao({ searchParams }: { searchParams: Promise<Parametros> }) {
  const parametros = await searchParams;
  const [todas, albuns] = await Promise.all([obterMoedas(), obterAlbuns()]);
  // Só em desenvolvimento: /colecao?exemplo=vazia mostra o ecrã de coleção vazia.
  const moedas = process.env.NODE_ENV !== "production" && um(parametros.exemplo) === "vazia" ? [] : todas;

  if (moedas.length === 0) return <Vazia />;

  const visiveis = filtrar(moedas, parametros);
  const paises = [...new Set(filtrar(moedas, {}).flatMap((m) => m.pais ?? []))];
  const escolhida = visiveis.find((m) => m.id === um(parametros.moeda)) ?? visiveis[0];
  const nomeAlbum = (m: Moeda) => albuns.find((a) => a.id === m.albumId)?.nome ?? "Sem álbum";
  const emLista = um(parametros.vista) === "lista";

  return (
    <>
      <header className="flex flex-col gap-3 px-5 pt-5 pb-3 desk:gap-4 desk:border-b desk:border-linha desk:px-8 desk:pt-[26px] desk:pb-[18px]">
        <div className="flex items-baseline justify-between gap-3 desk:items-center">
          <h1 className="titulo text-[32px] desk:text-[38px]">Coleção</h1>
          <span aria-live="polite" className="text-texto-2 desk:sr-only">
            {contagem(visiveis.length)}
          </span>
          <Link href="/nova" className={cn(botao(), "min-h-[46px] max-desk:hidden")}>
            <Icone nome="adicionar" tamanho={20} />
            Nova moeda
          </Link>
        </div>
        <Barra paises={paises} albuns={albuns} />
      </header>

      <div className="flex flex-1 items-stretch">
        <div className={cn("min-w-0 flex-1 bg-feltro p-5 desk:px-8 desk:py-[26px]", emLista && "desk:bg-parede")}>
          {visiveis.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-12 text-center">
              <p className="font-semibold">Nenhuma moeda com estes filtros</p>
              <Link href="/colecao" className={botao({ tipo: "secundario" })}>
                Limpar filtros
              </Link>
            </div>
          ) : (
            <>
              <ul className={cn("grid grid-cols-2 gap-x-[18px] gap-y-5 desk:grid-cols-[repeat(auto-fill,minmax(130px,1fr))] desk:gap-[26px]", emLista && "desk:hidden")}>
                {visiveis.map((m) => {
                  const ativa = m.id === escolhida.id;
                  return (
                    <li key={m.id}>
                      <Escolher id={m.id} escolhida={ativa} className="flex flex-col gap-2 text-center text-sm leading-snug">
                        <Cavidade foto={m.fotoFrente} className={cn(ativa && "desk:ring-4 desk:ring-patina")} />
                        <span>
                          <strong className="text-base font-semibold">{rotulo(m)}</strong>
                          <br />
                          {paisEAno(m)}
                        </span>
                      </Escolher>
                    </li>
                  );
                })}
              </ul>

              {emLista && (
                <table className="w-full border-collapse text-[15px] max-desk:hidden">
                  <thead>
                    <tr className="border-b border-borda-campo text-left text-sm text-texto-2">
                      {["Moeda", "País", "Ano", "Estado", "Álbum"].map((t) => (
                        <th key={t} scope="col" className="px-3 py-2.5 font-semibold">
                          {t}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visiveis.map((m) => (
                      <tr key={m.id} className={cn("border-b border-linha", m.id === escolhida.id && "bg-feltro/50")}>
                        <th scope="row" className="px-3 py-2.5 text-left">
                          <Escolher id={m.id} escolhida={m.id === escolhida.id} className="flex min-h-10 items-center gap-3 font-semibold">
                            {m.fotoFrente && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={m.fotoFrente} alt="" className="size-10 rounded-full" />
                            )}
                            {rotulo(m)}
                          </Escolher>
                        </th>
                        <td className="px-3">{m.pais}</td>
                        <td className="px-3">{ano(m)}</td>
                        <td className="px-3">{m.estado && NOME_ESTADO[m.estado]}</td>
                        <td className="px-3">{nomeAlbum(m)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}
        </div>

        {escolhida && (
          <aside aria-label="Resumo da moeda escolhida" className="sticky top-0 flex h-dvh w-[300px] flex-none flex-col gap-4 overflow-y-auto border-l border-linha p-7 max-[1099px]:hidden">
            {escolhida.fotoFrente && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={escolhida.fotoFrente} alt={`${rotulo(escolhida)}, frente`} className="mx-auto size-[200px] rounded-full" />
            )}
            <h2 className="titulo text-[26px]">{rotulo(escolhida)}</h2>
            <dl className="text-[15px]">
              {[
                ["País", escolhida.pais],
                ["Ano", ano(escolhida)],
                ["Estado", escolhida.estado && NOME_ESTADO[escolhida.estado]],
                ["Guardada em", nomeAlbum(escolhida)],
              ].map(([nome, valor]) => (
                <div key={nome} className="flex justify-between gap-3 border-b border-linha py-2.5">
                  <dt className="text-texto-2">{nome}</dt>
                  <dd className="font-semibold">{valor || "Por preencher"}</dd>
                </div>
              ))}
            </dl>
            <Link href={`/colecao/${escolhida.id}`} className={botao({ tipo: "secundario" })}>
              Abrir ficha
            </Link>
          </aside>
        )}
      </div>
    </>
  );
}

function Vazia() {
  return (
    <>
      <h1 className="titulo px-5 pt-5 pb-4 text-[32px] desk:px-8 desk:pt-[26px] desk:text-[38px]">Coleção</h1>
      <div className="flex flex-1 flex-col justify-between gap-8 bg-feltro px-5 py-6 desk:px-8">
        <div aria-hidden="true" className="grid w-full max-w-md grid-cols-3 gap-4">
          {Array.from({ length: 9 }, (_, i) => (
            <Cavidade key={i} />
          ))}
        </div>
        <div className="flex max-w-md flex-col gap-3">
          <h2 className="titulo text-[28px]">O tabuleiro está vazio</h2>
          <p>Fotografa a primeira moeda, frente e verso. A Lupa sugere o país, o ano e o valor.</p>
          <Link href="/nova" className={botao()}>
            Guardar primeira moeda
          </Link>
        </div>
      </div>
    </>
  );
}
