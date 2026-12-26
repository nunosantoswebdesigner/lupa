"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { lugaresDaPagina, paginaDe, POR_PAGINA } from "@/lib/paginacao-album";
import type { Album } from "@/lib/dados/tipos";
import { cn } from "@/lib/utils";
import { botao, campo } from "../botao";
import { Cavidade } from "../Cavidade";
import { Icone } from "../Icone";
import { PaginaAlbum } from "../PaginaAlbum";
import { SeletorEstado } from "../SeletorEstado";
import { Camara } from "./Camara";
import { Resultado } from "./Resultado";
import { CASOS, PASSOS, type Caso, type Passo } from "./tipos";

type Props = {
  albuns: Album[];
  /** Moedas já guardadas em cada álbum, pela ordem de entrada. */
  porAlbum: Record<string, { fotoFrente: string | null; nome: string }[]>;
  /** Onde está a moeda igual, para o caso "já tens". */
  igual: string;
};

const EXEMPLO = { frente: "/moedas/carlos-frente.svg", verso: "/moedas/carlos-verso.svg" };
const ETIQUETA = "flex flex-col gap-1.5 text-sm font-semibold";
const NOTA = "text-sm font-normal";

/**
 * Simulação da leitura por IA, para rever os ecrãs: /nova/exemplo?passo=resultado&caso=nao-existe
 * Não lê nem grava nada. Os ecrãs passam para NovaMoeda quando a IA for ligada.
 */
export function Fluxo(props: Props) {
  // A chave recomeça o fluxo quando o endereço muda.
  const parametros = useSearchParams();
  return <Passos key={parametros.toString()} {...props} />;
}

function Passos({ albuns, porAlbum, igual }: Props) {
  const router = useRouter();
  const parametros = useSearchParams();
  const pedido = parametros.get("passo") as Passo;
  const casoPedido = parametros.get("caso") as Caso;
  const caso: Caso = CASOS.includes(casoPedido) ? casoPedido : "existe";

  const [passo, setPasso] = useState<Passo>(PASSOS.includes(pedido) ? pedido : "fotografar");
  const [lado, setLado] = useState<"Frente" | "Verso">("Frente");
  const [anoLido, setAnoLido] = useState(caso === "nao-existe" ? "1881" : "1891");
  const [verificado, setVerificado] = useState(anoLido);
  const [dados, setDados] = useState({ pais: "Portugal", valor: "500 réis" });
  const [album, setAlbum] = useState(albuns[0]?.id ?? "");

  const manual = passo === "manual";
  const naoExiste = caso === "nao-existe" && verificado !== "1891";

  useEffect(() => {
    if (passo !== "analise") return;
    const t = setTimeout(() => setPasso("resultado"), 2500);
    return () => clearTimeout(t);
  }, [passo]);

  function disparar() {
    if (lado === "Frente") setLado("Verso");
    else setPasso("analise");
  }

  function preencher() {
    setDados({ pais: "", valor: "" });
    setAnoLido("");
    setPasso("manual");
  }

  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const botaoUsado = (e.nativeEvent as SubmitEvent).submitter;
    if (botaoUsado?.getAttribute("value") === "outra") router.push(`/nova/exemplo?n=${Date.now()}`);
    else setPasso("guardada");
  }

  const repetir = () => router.push(`/nova/exemplo?n=${Date.now()}`);

  if (passo === "guardada") {
    const anteriores = porAlbum[album] ?? [];
    const lista = [...anteriores, { fotoFrente: EXEMPLO.frente, nome: "Moeda nova" }];
    const pagina = paginaDe(anteriores.length);
    const nome = albuns.find((a) => a.id === album)?.nome;
    return (
      <Ecra>
        <div className="flex flex-1 flex-col items-center justify-center gap-6 bg-feltro px-6 py-8">
          <div className="w-full max-w-[310px]">
            <h1 className="titulo text-[34px]">Moeda guardada</h1>
            <p className="mt-1">{nome ? `Ficou no fim: ${nome}, página ${pagina}.` : "Ficou sem álbum."}</p>
          </div>
          {nome && <PaginaAlbum lugares={lugaresDaPagina(lista, pagina)} destaque={anteriores.length % POR_PAGINA} className="max-w-[310px]" />}
        </div>
        <Rodape>
          <Link href="/colecao" className={cn(botao({ tipo: "secundario" }), "flex-1")}>
            Ver ficha
          </Link>
          <button type="button" onClick={repetir} className={cn(botao(), "flex-1")}>
            Guardar outra
          </button>
        </Rodape>
      </Ecra>
    );
  }

  const semFotos = passo === "fotografar" || manual;
  const temResultado = passo === "resultado" || passo === "completar" || manual;

  return (
    <>
      {/* Telemóvel: câmara. */}
      {passo === "fotografar" && (
        <Ecra className="desk:hidden">
          <Camara lado={lado} foto={lado === "Frente" ? EXEMPLO.frente : EXEMPLO.verso} disparar={disparar} manual={preencher} />
        </Ecra>
      )}

      {passo === "analise" && (
        <Ecra className="desk:hidden">
          <Cabecalho titulo="Nova moeda" voltar={repetir} />
          <ALer />
          <Rodape>
            <button type="button" onClick={preencher} className={cn(botao({ tipo: "secundario" }), "flex-1 px-3")}>
              Preencher à mão
            </button>
            <button type="button" onClick={() => setPasso("resultado")} className={cn(botao(), "flex-1 px-3")}>
              Ver resultado
            </button>
          </Rodape>
        </Ecra>
      )}

      {passo === "resultado" && caso === "ilegivel" && (
        // Neste caso o menu fica visível no telemóvel.
        <div className="flex flex-1 flex-col desk:hidden">
          <Cabecalho titulo="Nova moeda" voltar={repetir} />
          <Fotos grandes />
          <div className="flex flex-1 flex-col gap-3 px-5 py-5">
            <Ilegivel />
            <button type="button" onClick={repetir} className={cn(botao(), "mt-auto")}>
              Repetir fotos
            </button>
            <button type="button" onClick={preencher} className={botao({ tipo: "secundario" })}>
              Preencher à mão
            </button>
          </div>
        </div>
      )}

      <div
        className={cn(
          "flex-1 desk:grid desk:min-h-dvh desk:grid-cols-1 min-[1100px]:grid-cols-2",
          // No telemóvel só aparece nos passos do formulário, a ocupar o ecrã todo.
          temResultado && !(caso === "ilegivel" && passo === "resultado")
            ? "flex flex-col bg-parede max-desk:fixed max-desk:inset-0 max-desk:z-30 max-desk:overflow-y-auto"
            : "hidden",
        )}
      >
        <div className="flex flex-col gap-7 bg-feltro p-8 max-desk:hidden">
          <h1 className="titulo text-[38px]">Nova moeda</h1>
          {passo === "analise" ? (
            <ALer />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-6">
                {(["Frente", "Verso"] as const).map((l) => (
                  <div key={l} className="flex flex-col items-center gap-3">
                    <Cavidade foto={semFotos ? null : l === "Frente" ? EXEMPLO.frente : EXEMPLO.verso} descricao={l} className="max-w-[250px]" />
                    <span className="font-semibold">{l}</span>
                    {!semFotos && (
                      <button type="button" onClick={repetir} className={cn(botao({ tipo: "secundario" }), "min-h-11 px-4")}>
                        Trocar foto
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <label className="flex min-h-48 flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-botao border-2 border-dashed border-patina/60 p-6 text-center focus-within:outline-3 focus-within:outline-foco">
                <Icone nome="foto" />
                <span className="font-semibold">Larga aqui as fotos ou escolhe do computador</span>
                <span className="text-[15px]">Duas fotos, frente e verso. JPG, PNG ou HEIC.</span>
                <input type="file" accept="image/*,.heic" multiple className="sr-only" onChange={() => setPasso("analise")} />
              </label>
            </>
          )}
        </div>

        {(passo === "fotografar" || passo === "analise") && (
          <div className="flex flex-col items-start justify-center gap-4 p-8 max-desk:hidden">
            <h2 className="titulo text-2xl">{passo === "analise" ? "Um momento" : "Junta as fotos"}</h2>
            <p className="text-texto-2">
              {passo === "analise" ? "Os dados aparecem aqui quando a leitura terminar." : "Frente e verso. A Lupa sugere o país, o ano e o valor."}
            </p>
            {passo === "fotografar" && (
              <div className="flex flex-wrap gap-2.5">
                <button type="button" onClick={() => setPasso("analise")} className={botao()}>
                  Usar fotos de exemplo
                </button>
                <button type="button" onClick={preencher} className={botao({ tipo: "secundario" })}>
                  Preencher à mão
                </button>
              </div>
            )}
          </div>
        )}

        {temResultado && (
          <form onSubmit={guardar} className={cn("flex flex-1 flex-col", caso === "ilegivel" && passo === "resultado" && "hidden")}>
            <div className="desk:hidden">
              <Cabecalho
                titulo={passo === "completar" ? "Completar ficha" : manual ? "Preencher à mão" : "Resultado da leitura"}
                voltar={passo === "completar" ? () => setPasso("resultado") : repetir}
              />
              {passo === "resultado" && <Fotos />}
              {passo === "completar" && (
                <div className="flex items-center gap-3.5 bg-feltro px-5 py-3">
                  <div className="w-16 flex-none">
                    <Cavidade foto={EXEMPLO.frente} />
                  </div>
                  <p>
                    <strong className="block text-lg font-semibold">{dados.valor}</strong>
                    {[dados.pais, verificado].filter(Boolean).join(", ")}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-[18px] desk:p-8">
              {passo !== "manual" && (
                <div className={cn("flex flex-col gap-3", passo === "completar" && "max-desk:hidden")}>
                  <div className="max-desk:hidden">
                    <h2 className="titulo text-2xl">Resultado da leitura</h2>
                    <p className="text-texto-2">A Lupa leu estes dados nas fotos. Corrige o que estiver errado.</p>
                  </div>
                  <div aria-live="polite" className="flex flex-col gap-3 border-b border-linha px-5 py-4 desk:flex-row desk:flex-wrap desk:gap-8 desk:px-0 desk:py-2 desk:pb-5">
                    {caso === "ilegivel" ? (
                      <Ilegivel />
                    ) : naoExiste ? (
                      <Resultado
                        tom="erro"
                        icone="fechar"
                        titulo="Esta moeda não existe"
                        texto={`Não há 500 réis de D. Carlos I de ${verificado}: ele só reinou a partir de 1889. Pode ser um ano mal lido ou uma imitação.`}
                      />
                    ) : caso === "sem-catalogo" ? (
                      <Resultado
                        tom="aviso"
                        icone="procurar"
                        titulo="Não foi possível confirmar"
                        texto="O catálogo não respondeu. Podes guardar e confirmar mais tarde."
                      />
                    ) : (
                      <>
                        <Resultado icone="confirmar" titulo="Esta moeda existe" texto={`500 réis de D. Carlos I, Portugal, ${verificado}`} />
                        {caso === "repetida" ? (
                          <Resultado tom="aviso" icone="colecao" titulo="Já tens uma igual" texto={igual} />
                        ) : (
                          <Resultado icone="adicionar" titulo="Ainda não a tens" texto="Vai ser a primeira na tua coleção" />
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}

              <div className={cn("grid grid-cols-2 gap-x-2.5 gap-y-4 px-5 desk:grid-cols-3 desk:px-0 [&>*]:min-w-0", passo === "completar" && "max-desk:hidden")}>
                <label className={ETIQUETA}>
                  País
                  <input name="pais" value={dados.pais} onChange={(e) => setDados({ ...dados, pais: e.target.value })} className={campo} />
                  {!manual && <span className={cn(NOTA, "text-texto-2")}>Lido na legenda</span>}
                </label>
                <label className={ETIQUETA}>
                  Valor facial
                  <input name="valorFacial" value={dados.valor} onChange={(e) => setDados({ ...dados, valor: e.target.value })} className={campo} />
                  {!manual && <span className={cn(NOTA, "text-texto-2")}>Lido no verso</span>}
                </label>
                <label className={cn(ETIQUETA, "col-span-2 desk:col-span-1", naoExiste && "text-cobre")}>
                  <span className="text-tinta">Ano</span>
                  <input
                    name="ano"
                    inputMode="numeric"
                    aria-invalid={naoExiste}
                    value={anoLido}
                    onChange={(e) => setAnoLido(e.target.value)}
                    className={cn(campo, naoExiste && "border-cobre")}
                  />
                  {!manual && <span className={cn(NOTA, naoExiste ? "text-cobre" : "text-aviso")}>{naoExiste ? "Vê se na moeda está 1891" : "Confirma: o último algarismo está gasto"}</span>}
                </label>
              </div>

              <div className={cn("flex flex-col gap-[18px] px-5 pb-6 desk:border-t desk:border-linha desk:px-0 desk:pt-[18px] desk:pb-0", passo === "resultado" && "max-desk:hidden")}>
                <label className={cn(ETIQUETA, passo === "completar" && "max-desk:hidden")}>
                  Nome
                  <input name="nome" defaultValue={manual ? "" : "500 réis, D. Carlos I"} className={campo} />
                </label>
                <SeletorEstado inicial={null} />
                <label className={ETIQUETA}>
                  Álbum ou secção
                  <select name="album" value={album} onChange={(e) => setAlbum(e.target.value)} className={campo}>
                    {albuns.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.nome}
                      </option>
                    ))}
                    <option value="">Sem álbum</option>
                  </select>
                </label>
                <p className="text-sm text-texto-2 desk:hidden">Podes deixar campos em branco e completar depois.</p>
                <label className={cn(ETIQUETA, "max-desk:hidden")}>
                  Notas
                  <textarea name="notas" rows={3} className={`${campo} h-auto py-2`} />
                </label>
                <div className="flex flex-wrap gap-2.5 max-desk:hidden">
                  <button type="submit" className={botao()}>
                    Guardar moeda
                  </button>
                  <button type="submit" value="outra" className={botao({ tipo: "secundario" })}>
                    Guardar e adicionar outra
                  </button>
                </div>
              </div>
            </div>

            {/* Telemóvel: ações fixas em baixo. */}
            <div className="mt-auto desk:hidden">
              <Rodape>
                {passo !== "resultado" ? (
                  <button key="guardar" type="submit" className={cn(botao(), "flex-1")}>
                    Guardar moeda
                  </button>
                ) : naoExiste ? (
                  <>
                    <button type="button" onClick={() => setPasso("completar")} className={cn(botao({ tipo: "secundario" }), "flex-1 px-3")}>
                      Guardar assim
                    </button>
                    <button type="button" onClick={() => setVerificado(anoLido)} className={cn(botao(), "flex-1 px-3")}>
                      Ver de novo
                    </button>
                  </>
                ) : caso === "repetida" ? (
                  <>
                    <Link href="/colecao" className={cn(botao({ tipo: "secundario" }), "flex-1 px-3")}>
                      Ver a que tenho
                    </Link>
                    <button key="repetida" type="button" onClick={() => setPasso("completar")} className={cn(botao(), "flex-1 px-3")}>
                      Guardar repetida
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={repetir} className={cn(botao({ tipo: "secundario" }), "flex-1 px-3")}>
                      Repetir fotos
                    </button>
                    <button key="confirmar" type="button" onClick={() => setPasso("completar")} className={cn(botao(), "flex-1 px-3")}>
                      Confirmar
                    </button>
                  </>
                )}
              </Rodape>
            </div>

            {/* No desktop, corrigir o ano pede nova verificação. */}
            {naoExiste && (
              <button type="button" onClick={() => setVerificado(anoLido)} className={cn(botao({ tipo: "secundario" }), "mx-8 mb-6 self-start max-desk:hidden")}>
                Ver de novo
              </button>
            )}
          </form>
        )}
      </div>
    </>
  );
}

/** Ecrã inteiro no telemóvel, por cima do menu. */
function Ecra({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-1 flex-col bg-parede max-desk:fixed max-desk:inset-0 max-desk:z-30 max-desk:overflow-y-auto", className)}>{children}</div>;
}

function Cabecalho({ titulo, voltar }: { titulo: string; voltar: () => void }) {
  return (
    <header className="flex items-center gap-2 px-3 pt-[calc(16px+env(safe-area-inset-top))] pb-3">
      <button type="button" onClick={voltar} aria-label="Voltar" className="flex size-11 items-center justify-center rounded-full">
        <Icone nome="voltar" />
      </button>
      <h1 className="titulo text-xl">{titulo}</h1>
    </header>
  );
}

function Rodape({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 flex justify-center gap-2.5 border-t border-linha bg-parede px-5 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))] desk:static desk:pb-6 desk:[&>*]:max-w-60">
      {children}
    </div>
  );
}

function Fotos({ grandes }: { grandes?: boolean }) {
  return (
    <div className="flex justify-center gap-3.5 bg-feltro px-5 py-4">
      {(["Frente", "Verso"] as const).map((l) => (
        <figure key={l} className={cn("flex w-24 flex-col items-center gap-2 text-sm", grandes && "w-36")}>
          <Cavidade foto={l === "Frente" ? EXEMPLO.frente : EXEMPLO.verso} descricao={l} />
          <figcaption>{l}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function ALer() {
  return (
    <div role="status" className="flex flex-1 flex-col items-center justify-center gap-6 bg-feltro px-6 text-center">
      <div className="relative w-[280px] max-w-full">
        <Cavidade foto={EXEMPLO.frente} />
        <span aria-hidden="true" className="absolute top-[30%] left-[42%] size-[50%] animate-pulse">
          <span className="absolute top-[80%] left-[80%] h-[18px] w-[55%] origin-left rotate-45 rounded-full bg-patina" />
          <span className="absolute inset-0 rounded-full border-[14px] border-patina bg-parede/20" />
        </span>
      </div>
      <div>
        <p className="titulo text-2xl">A ler a moeda</p>
        <p className="mt-1 text-texto-2">Procuro o país, o ano e o valor facial, e vejo se a moeda existe.</p>
      </div>
    </div>
  );
}

function Ilegivel() {
  return (
    <div>
      <p className="titulo text-[28px]">Não consegui ler esta moeda</p>
      <p className="mt-2 text-texto-2">A legenda está pouco visível. Uma luz de lado ajuda a mostrar o relevo.</p>
    </div>
  );
}
