"use client";

import Link from "next/link";
import { useState } from "react";

import { criarMoeda } from "@/lib/acoes/moedas";
import type { Album, Moeda } from "@/lib/dados/tipos";
import { frenteDe } from "@/lib/dados/formatar";
import { lugaresDaPagina } from "@/lib/paginacao-album";
import { cn } from "@/lib/utils";
import { botao } from "../botao";
import { FormMoeda } from "../FormMoeda";
import { useFotos } from "../fotos/useFotos";
import { PaginaAlbum } from "../PaginaAlbum";
import { Captura } from "./Captura";

type Props = { albuns: Album[]; moedas: Moeda[] };
type Guardada = Exclude<Awaited<ReturnType<typeof criarMoeda>>, { erro: string }>;

export function NovaMoeda(props: Props) {
  // Mudar a chave recomeça do zero, para "Guardar outra".
  const [volta, setVolta] = useState(0);
  return <Passos key={volta} {...props} outra={() => setVolta((v) => v + 1)} />;
}

/** Fotografar, completar a ficha e guardar. A leitura por IA entra entre os dois primeiros. */
function Passos({ albuns, moedas, outra }: Props & { outra: () => void }) {
  const { fotos, escolher } = useFotos();
  const [capturado, setCapturado] = useState(false);
  const [guardada, setGuardada] = useState<Guardada | null>(null);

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
          <Captura fotos={fotos} escolher={escolher} seguir={() => setCapturado(true)} />
        </div>
      )}
      <div className={cn(!capturado && "max-desk:hidden")}>
        <FormMoeda
          titulo="Nova moeda"
          albuns={albuns}
          fotos={fotos}
          escolher={escolher}
          voltar={{ acao: () => setCapturado(false) }}
          botaoGuardar="Guardar moeda"
          guardar={guardar}
        />
      </div>
    </>
  );
}
