"use client";

import { Dialog } from "@base-ui/react/dialog";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { criarMoeda } from "@/lib/acoes/moedas";
import type { Album, Moeda } from "@/lib/dados/tipos";
import { frenteDe, rotulo } from "@/lib/dados/formatar";
import { posicaoNoAlbum } from "@/lib/dados/posicao";
import type { Leitura } from "@/lib/ia/tipos";
import { Rodinha } from "../Rodinha";
import { lugaresDaPagina } from "@/lib/paginacao-album";
import { cn } from "@/lib/utils";
import { botao } from "../botao";
import { FormMoeda } from "../FormMoeda";
import { useFotos } from "../fotos/useFotos";
import { PaginaAlbum } from "../PaginaAlbum";
import { ALer } from "./ALer";
import { Captura } from "./Captura";
import { Resultado } from "./Resultado";

type Props = { albuns: Album[]; moedas: Moeda[] };
type Guardada = Exclude<Awaited<ReturnType<typeof criarMoeda>>, { erro: string }>;

export function NovaMoeda(props: Props) {
  // Mudar a chave recomeça do zero, para "Guardar outra".
  const [volta, setVolta] = useState(0);
  return <Passos key={volta} {...props} outra={() => setVolta((v) => v + 1)} />;
}

/** Fotografar, ler com a IA, confirmar a ficha e guardar. */
function Passos({ albuns, moedas, outra }: Props & { outra: () => void }) {
  const { fotos, escolher, recortar, semRecorte } = useFotos();
  const [capturado, setCapturado] = useState(false);
  const [guardada, setGuardada] = useState<Guardada | null>(null);

  const [leitura, setLeitura] = useState<Leitura | null>(null);
  const [erroLeitura, setErroLeitura] = useState("");
  const [campos, setCampos] = useState({ pais: "", valor: "", ano: "" });
  const [aLer, setALer] = useState(false);
  const pedido = useRef<AbortController>(null);
  useEffect(() => () => pedido.current?.abort(), []);

  async function ler() {
    const dados = new FormData();
    fotos.forEach((f, i) => f.ficheiro && dados.set(i === 0 ? "frente" : "verso", f.ficheiro));
    // Pela ordem em que seguem para a IA.
    const lidos = fotos.flatMap((f) => (f.ficheiro ? [f.ficheiro] : []));
    pedido.current?.abort();
    const este = (pedido.current = new AbortController());
    setErroLeitura("");
    setALer(true);
    // O ecrã fica bloqueado enquanto se espera, por isso a espera tem de acabar.
    const limite = setTimeout(() => este.abort("demorou"), 60_000);
    try {
      const resposta = await fetch("/api/ler", { method: "POST", body: dados, signal: este.signal });
      const r = (await resposta.json()) as { leitura?: Leitura; erro?: string };
      if (!r.leitura) throw new Error(r.erro);
      setLeitura(r.leitura);
      await Promise.all(lidos.map((f, i) => recortar(f, r.leitura!.caixas?.[i])));
    } catch (erro) {
      const demorou = este.signal.reason === "demorou";
      // Cancelado porque se saiu do ecrã ou começou outra leitura.
      if (este.signal.aborted && !demorou) return;
      setErroLeitura(!demorou && erro instanceof Error && erro.message ? erro.message : "Não foi possível ler as fotos. Preenche à mão ou tenta outra vez.");
    } finally {
      clearTimeout(limite);
    }
    if (pedido.current === este) setALer(false);
  }

  function seguir() {
    setCapturado(true);
    if (fotos.some((f) => f.ficheiro)) ler();
  }

  const igualA = (a: string | null, b: string) => (a ?? "").trim().toLocaleLowerCase("pt") === b.trim().toLocaleLowerCase("pt");
  const repetida =
    campos.valor && campos.ano
      ? moedas.find((m) => igualA(m.valorFacial, campos.valor) && igualA(m.pais, campos.pais) && String(m.anoInicio) === campos.ano.trim())
      : undefined;
  const lugar = repetida && posicaoNoAlbum(moedas, repetida);

  const aviso = (erroLeitura || leitura || repetida) && (
    <div aria-live="polite" className="contents">
      {erroLeitura && <Resultado tom="aviso" icone="procurar" titulo="A leitura falhou" texto={erroLeitura} />}
      {leitura && !leitura.legivel && (
        <Resultado tom="erro" icone="fechar" titulo="Não consegui ler esta moeda" texto="Uma luz de lado ajuda a mostrar o relevo. Podes trocar as fotos ou preencher à mão." />
      )}
      {leitura?.legivel && (
        <Resultado tom="aviso" icone="procurar" titulo="Confirma os dados" texto="A Lupa leu-os nas fotos. Ainda não há catálogo para confirmar se a moeda existe." />
      )}
      {repetida && (
        <Resultado
          tom="aviso"
          icone="colecao"
          titulo="Já tens uma igual"
          texto={[rotulo(repetida), lugar && `${albuns.find((a) => a.id === repetida.albumId)?.nome}, página ${lugar.pagina}`].filter(Boolean).join(". ")}
        />
      )}
    </div>
  );

  async function guardar(dados: FormData) {
    const r = await criarMoeda(dados);
    if (r.erro !== undefined) return { erro: r.erro };
    setGuardada(r);
  }

  if (guardada) {
    const lista = moedas
      .filter((m) => guardada.album && albuns.find((a) => a.id === m.albumId)?.nome === guardada.album)
      .sort((a, b) => a.entrouNoAlbumEm.localeCompare(b.entrouNoAlbumEm))
      .map((m) => ({ nome: m.nome, fotoFrente: frenteDe(m) }));
    return (
      <div className="flex flex-1 flex-col bg-parede max-desk:fixed max-desk:inset-0 max-desk:z-30 max-desk:overflow-y-auto">
        <div className="flex flex-1 flex-col items-center justify-center gap-6 bg-feltro px-6 py-8">
          <div className="w-full max-w-[310px]">
            <h1 className="titulo text-[34px]">Moeda guardada</h1>
            <p className="mt-1">
              {guardada.album && guardada.posicao ? `Ficou no fim: ${guardada.album}, página ${guardada.posicao.pagina}.` : "Ficou sem álbum."}
            </p>
          </div>
          {guardada.posicao && (
            // A lista já traz a moeda nova: a página é atualizada depois de guardar.
            <PaginaAlbum lugares={lugaresDaPagina(lista, guardada.posicao.pagina)} destaque={guardada.posicao.lugar} className="max-w-[310px]" />
          )}
        </div>
        <div className="sticky bottom-0 flex justify-center gap-2.5 border-t border-linha bg-parede px-5 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))] desk:pb-6">
          <Link href={`/colecao/${guardada.id}`} className={cn(botao({ tipo: "secundario" }), "flex-1 desk:max-w-60")}>
            Ver ficha
          </Link>
          <button type="button" onClick={outra} className={cn(botao(), "flex-1 desk:max-w-60")}>
            Guardar outra
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {!capturado && (
        <div className="desk:hidden">
          <Captura fotos={fotos} escolher={escolher} seguir={seguir} />
        </div>
      )}
      {/* Bloqueia tudo, incluindo o menu e o teclado: enquanto a IA lê, só se pode esperar. */}
      <Dialog.Root open={aLer} disablePointerDismissal>
        <Dialog.Portal>
          <Dialog.Popup aria-label="A ler a moeda" className="fixed inset-0 z-50 flex flex-col bg-feltro">
            <ALer foto={fotos[0].url} />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
      <div className={cn(!capturado && "max-desk:hidden")}>
        <FormMoeda
          titulo="Nova moeda"
          albuns={albuns}
          fotos={fotos}
          escolher={escolher}
          voltar={{ acao: () => setCapturado(false) }}
          botaoGuardar="Guardar moeda"
          guardar={guardar}
          leitura={leitura}
          aviso={aviso}
          accaoFotos={
            fotos.some((f) => f.ficheiro) && (
              <div className="flex flex-wrap justify-center gap-2.5">
                <button type="button" onClick={ler} disabled={aLer} className={botao({ tipo: "secundario" })}>
                  {aLer && <Rodinha />}
                  {aLer ? "A ler a moeda..." : "Ler as fotos"}
                </button>
                {fotos.some((f) => f.recorte) && (
                  <button type="button" onClick={semRecorte} className={botao({ tipo: "secundario" })}>
                    Sem recorte
                  </button>
                )}
              </div>
            )
          }
          aoMudar={(d) => setCampos({ pais: String(d.get("pais") ?? ""), valor: String(d.get("valorFacial") ?? ""), ano: String(d.get("ano") ?? "") })}
        />
      </div>
    </>
  );
}
