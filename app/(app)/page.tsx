import type { Metadata } from "next";
import Link from "next/link";

import { botao } from "@/components/lupa/botao";
import { Cavidade } from "@/components/lupa/Cavidade";
import { Icone } from "@/components/lupa/Icone";
import { Simbolo } from "@/components/lupa/Logo";
import { obterMoedas, obterUtilizador } from "@/lib/dados";
import { filtrar } from "@/lib/dados/filtros";
import { ano, contagem, frenteDe, paisEAno, rotulo } from "@/lib/dados/formatar";
import type { Moeda } from "@/lib/dados/tipos";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Home" };

const EPOCAS = [
  { curto: "até 1799", longo: "até 1799", de: -Infinity, ate: 1799 },
  { curto: "1800", longo: "1800 a 1849", de: 1800, ate: 1849 },
  { curto: "1850", longo: "1850 a 1899", de: 1850, ate: 1899 },
  { curto: "1900", longo: "1900 a 1949", de: 1900, ate: 1949 },
  { curto: "1950", longo: "1950 a 1999", de: 1950, ate: 1999 },
  { curto: "2000", longo: "desde 2000", de: 2000, ate: Infinity },
];

function porEpoca(moedas: Moeda[]) {
  return EPOCAS.map((e) => ({
    ...e,
    total: moedas.filter((m) => m.anoInicio !== null && m.anoInicio >= e.de && m.anoInicio <= e.ate).length,
  })).filter((e) => e.de < 2000 || e.total > 0);
}

/** Os cinco países com mais moedas e o resto em "Outros". */
function porPais(moedas: Moeda[]) {
  const totais = new Map<string, number>();
  for (const m of moedas) if (m.pais) totais.set(m.pais, (totais.get(m.pais) ?? 0) + 1);
  const ordenados: [string, number][] = [...totais].sort((a, b) => b[1] - a[1]);
  const outros = ordenados.slice(5).reduce((s, [, n]) => s + n, 0);
  return outros ? [...ordenados.slice(0, 5), ["Outros", outros] as [string, number]] : ordenados;
}

export default async function Home() {
  const [moedas, utilizador] = await Promise.all([obterMoedas(), obterUtilizador()]);
  const recentes = filtrar(moedas, {}).slice(0, 7);
  const epocas = porEpoca(moedas);
  const paises = porPais(moedas);
  const maiorEpoca = Math.max(1, ...epocas.map((e) => e.total));
  const maiorPais = Math.max(1, ...paises.map(([, n]) => n));
  const porCompletar = [
    { total: filtrar(moedas, { album: "sem" }).length, texto: "sem álbum", href: "/colecao?album=sem" },
    { total: filtrar(moedas, { falta: "verso" }).length, texto: "só com foto da frente", href: "/colecao?falta=verso" },
  ].filter((l) => l.total > 0);

  return (
    <>
      <header className="flex items-center justify-between px-5 pt-5 pb-3 desk:hidden">
        <p className="flex items-center gap-2 font-titulo text-2xl font-bold tracking-tight">
          <Simbolo tamanho={32} className="text-patina" />
          Lupa
        </p>
        <Link href="/colecao" aria-label="Procurar moedas" className="flex size-11 items-center justify-center rounded-full">
          <Icone nome="procurar" />
        </Link>
      </header>

      <div className="flex flex-wrap items-end justify-between gap-4 px-5 pt-1 pb-5 desk:px-9 desk:pt-7 desk:pb-[22px]">
        <div>
          <h1 className="titulo text-[46px] tracking-[-0.03em] desk:text-[60px] desk:tracking-[-0.035em]">
            {contagem(moedas.length)}
          </h1>
          <p className="mt-1.5 text-texto-2 desk:hidden">{utilizador.nome}</p>
        </div>
        <Link href="/nova" className={cn(botao(), "max-desk:hidden")}>
          <Icone nome="adicionar" tamanho={20} />
          Nova moeda
        </Link>
      </div>

      {moedas.length === 0 && (
        <div className="flex flex-col items-start gap-3 bg-feltro px-5 py-8 desk:px-9">
          <h2 className="titulo text-[28px]">O tabuleiro está vazio</h2>
          <p>Fotografa a primeira moeda, frente e verso.</p>
          <Link href="/nova" className={botao()}>
            Guardar primeira moeda
          </Link>
        </div>
      )}

      {moedas.length > 0 && (<>
      <section aria-labelledby="ultimas" className="flex flex-col gap-3.5 bg-feltro px-5 py-[18px] desk:gap-[18px] desk:px-9 desk:pt-6 desk:pb-7">
        <div className="flex items-baseline justify-between">
          <h2 id="ultimas" className="font-semibold desk:font-titulo desk:text-xl">
            Últimas guardadas
          </h2>
          <Link href="/colecao" className="text-[15px] font-semibold text-patina-escura underline">
            <span className="desk:hidden">Ver todas</span>
            <span className="max-desk:hidden">Ver coleção</span>
          </Link>
        </div>
        <ul className="grid grid-cols-3 gap-3.5 desk:grid-cols-[repeat(auto-fit,minmax(130px,1fr))] desk:gap-[22px]">
          {recentes.map((m, i) => (
            <li key={m.id} className={cn(i === 6 && "max-desk:hidden")}>
              <Link href={`/colecao/${m.id}`} className="flex flex-col gap-1.5 text-center text-[13px] leading-tight desk:gap-2.5 desk:text-sm">
                <Cavidade foto={frenteDe(m)} />
                <span>
                  <strong className="font-semibold desk:text-base">{rotulo(m)}</strong>
                  <br />
                  <span className="desk:hidden">{ano(m)}</span>
                  <span className="max-desk:hidden">{paisEAno(m)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-12 px-5 py-[18px] desk:grid-cols-[repeat(auto-fit,minmax(260px,1fr))] desk:px-9 desk:py-7">
        <section aria-labelledby="epoca" className="flex flex-col gap-2.5">
          <h2 id="epoca" className="font-semibold desk:font-titulo desk:text-xl">
            Por época
          </h2>
          <ul className="grid auto-cols-fr grid-flow-col gap-1.5 text-center text-[13px] text-texto-2 desk:gap-2">
            {epocas.map((e) => (
              <li key={e.curto} className="flex flex-col justify-end gap-1">
                <span className="font-semibold text-tinta">{e.total}</span>
                <span aria-hidden="true" className="h-[calc(var(--parte)*70px)] rounded-t-[3px] bg-patina desk:h-[calc(var(--parte)*190px)]" style={{ "--parte": e.total / maiorEpoca } as React.CSSProperties} />
                <span className="whitespace-nowrap desk:hidden">{e.curto}</span>
                <span className="min-h-10 max-desk:hidden">{e.longo}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="pais" className="flex flex-col gap-3 max-desk:hidden">
          <h2 id="pais" className="titulo text-xl">
            Por país
          </h2>
          <ul className="flex flex-col gap-[18px] text-[15px]">
            {paises.map(([nome, total]) => (
              <li key={nome} className="grid grid-cols-[90px_1fr_32px] items-center gap-4">
                <span>{nome}</span>
                <span aria-hidden="true" className="h-3.5 rounded-r-[3px] bg-patina" style={{ width: `${(total / maiorPais) * 100}%` }} />
                <strong className="text-right font-semibold">{total}</strong>
              </li>
            ))}
          </ul>
        </section>

        {porCompletar.length > 0 && (
          <section aria-labelledby="completar" className="flex flex-col gap-1 max-desk:hidden">
            <h2 id="completar" className="titulo text-xl">
              Por completar
            </h2>
            <ul>
              {porCompletar.map((l) => (
                <li key={l.href} className="border-b border-linha">
                  <Link href={l.href} className="flex min-h-14 items-center justify-between gap-3">
                    <span>
                      <strong className="font-semibold">{l.total}</strong> {l.total === 1 ? "moeda" : "moedas"} {l.texto}
                    </span>
                    <Icone nome="seguinte" tamanho={18} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      </>)}
    </>
  );
}
