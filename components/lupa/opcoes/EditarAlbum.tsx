"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog } from "@base-ui/react/dialog";
import { useId, useState, useTransition, type FormEvent, type ReactNode } from "react";

import { contagem } from "@/lib/dados/formatar";
import { apagarAlbum, guardarAlbum } from "@/lib/acoes/albuns";
import { POR_ALBUM } from "@/lib/dados/albuns";
import type { Album } from "@/lib/dados/tipos";
import { botao, campo } from "../botao";
import { Rodinha } from "../Rodinha";

/** Folha em baixo no telemóvel, janela ao centro no desktop. */
const FOLHA =
  "fixed inset-x-0 bottom-0 z-50 flex max-h-dvh flex-col gap-4 overflow-y-auto rounded-t-folha bg-parede px-5 pt-7 pb-[calc(24px+env(safe-area-inset-bottom))] desk:inset-auto desk:top-1/2 desk:left-1/2 desk:w-[420px] desk:-translate-x-1/2 desk:-translate-y-1/2 desk:rounded-folha desk:p-7";

type Props = {
  /** Sem álbum, serve para criar um novo. */
  album?: Album;
  moedas?: number;
  /** Países já usados, para sugerir. */
  paises: string[];
  classeBotao: string;
  etiqueta?: string;
  children: ReactNode;
};

/** Criar, mudar o nome e apagar. */
export function EditarAlbum({ album, moedas = 0, paises, classeBotao, etiqueta, children }: Props) {
  const [aberto, setAberto] = useState(false);
  const [aGuardar, iniciar] = useTransition();
  const [erro, setErro] = useState("");
  const lista = useId();
  // Sem número, o álbum tem nome próprio.
  const nomeInicial = album && album.numero === null ? album.nome : "";
  const [nome, setNome] = useState(nomeInicial);

  function guardar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const dados = new FormData(ev.currentTarget);
    setErro("");
    iniciar(async () => {
      const r = await guardarAlbum(album?.id ?? null, dados);
      if (r?.erro) setErro(r.erro);
      else setAberto(false);
    });
  }

  function apagar(id: string) {
    iniciar(async () => {
      await apagarAlbum(id);
      setAberto(false);
    });
  }

  return (
    <>
      <Dialog.Root
        open={aberto}
        onOpenChange={(v) => {
          setAberto(v);
          setErro("");
          setNome(nomeInicial);
        }}
      >
        <Dialog.Trigger aria-label={etiqueta} className={classeBotao}>
          {children}
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-tinta/55" />
          <Dialog.Popup className={FOLHA}>
            <Dialog.Title className="titulo text-2xl">{album ? `Editar ${album.nome}` : "Novo álbum"}</Dialog.Title>
            <form onSubmit={guardar} className="flex flex-col gap-4">
              <div className={nome.trim() ? "grid gap-3" : "grid grid-cols-[minmax(0,1fr)_110px] gap-3"}>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  País
                  <input name="pais" required autoFocus list={lista} defaultValue={album?.pais ?? ""} placeholder="Portugal" className={campo} />
                </label>
                {!nome.trim() && (
                  <label className="flex flex-col gap-1.5 text-sm font-semibold">
                    Número
                    <input name="numero" type="number" min={1} inputMode="numeric" defaultValue={album?.numero ?? ""} placeholder="Auto" className={campo} />
                  </label>
                )}
              </div>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Nome (opcional)
                <input name="nome" maxLength={60} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Portugal Comemorativo" className={campo} />
              </label>
              <datalist id={lista}>
                {paises.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
              <p className="text-sm text-texto-2">
                {nome.trim()
                  ? "A bandeira é a do país. As moedas novas não entram aqui sozinhas: escolhes este álbum na moeda."
                  : "Sem número, fica o seguinte desse país."}{" "}
                Cada álbum leva {POR_ALBUM} moedas.
              </p>
              <p role="alert" className="text-sm font-semibold text-cobre empty:hidden">
                {erro}
              </p>
              <button type="submit" disabled={aGuardar} className={`${botao()} mt-1`}>
                {aGuardar && <Rodinha />}
                {album ? "Guardar alterações" : "Criar"}
              </button>
              <Dialog.Close className={botao({ tipo: "secundario" })}>Cancelar</Dialog.Close>
            </form>

            {album && (
              <AlertDialog.Root>
                <AlertDialog.Trigger disabled={aGuardar} className="flex min-h-11 items-center justify-center gap-2 font-semibold text-cobre underline disabled:opacity-50">
                  {aGuardar && <Rodinha />}
                  Apagar álbum
                </AlertDialog.Trigger>
                <AlertDialog.Portal>
                  <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-tinta/55" />
                  <AlertDialog.Popup className={FOLHA}>
                    <AlertDialog.Title className="titulo text-2xl">Apagar {album.nome}?</AlertDialog.Title>
                    <AlertDialog.Description className="text-texto-2">
                      As moedas não são apagadas.{" "}
                      {moedas > 0 && `${contagem(moedas)} ${moedas === 1 ? "fica" : "ficam"} sem álbum.`}
                    </AlertDialog.Description>
                    <AlertDialog.Close className={botao({ tipo: "apagar" })} onClick={() => apagar(album.id)}>
                      Apagar
                    </AlertDialog.Close>
                    <AlertDialog.Close className={botao({ tipo: "secundario" })}>Manter</AlertDialog.Close>
                  </AlertDialog.Popup>
                </AlertDialog.Portal>
              </AlertDialog.Root>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
