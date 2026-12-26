"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog } from "@base-ui/react/dialog";
import { useState, type FormEvent, type ReactNode } from "react";

import { contagem } from "@/lib/dados/formatar";
import type { Album } from "@/lib/dados/tipos";
import { botao, campo } from "../botao";

/** Folha em baixo no telemóvel, janela ao centro no desktop. */
const FOLHA =
  "fixed inset-x-0 bottom-0 z-50 flex max-h-dvh flex-col gap-4 overflow-y-auto rounded-t-folha bg-parede px-5 pt-7 pb-[calc(24px+env(safe-area-inset-bottom))] desk:inset-auto desk:top-1/2 desk:left-1/2 desk:w-[420px] desk:-translate-x-1/2 desk:-translate-y-1/2 desk:rounded-folha desk:p-7";

type Props = {
  /** Sem álbum, serve para criar um novo. */
  album?: Album;
  moedas?: number;
  classeBotao: string;
  etiqueta?: string;
  children: ReactNode;
};

/** Criar, mudar o nome e apagar. Nesta fase nada fica guardado. */
export function EditarAlbum({ album, moedas = 0, classeBotao, etiqueta, children }: Props) {
  const [aberto, setAberto] = useState(false);
  const [aviso, setAviso] = useState("");

  function terminar(e?: FormEvent) {
    e?.preventDefault();
    setAberto(false);
    setAviso("Nesta fase ainda não fica guardado.");
  }

  return (
    <>
      <Dialog.Root
        open={aberto}
        onOpenChange={(v) => {
          setAberto(v);
          if (v) setAviso("");
        }}
      >
        <Dialog.Trigger aria-label={etiqueta} className={classeBotao}>
          {children}
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-tinta/55" />
          <Dialog.Popup className={FOLHA}>
            <Dialog.Title className="titulo text-2xl">{album ? `Editar ${album.nome}` : "Novo álbum ou secção"}</Dialog.Title>
            <form onSubmit={terminar} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Nome
                <input name="nome" required autoFocus defaultValue={album?.nome} placeholder="Por exemplo, Álbum 3" className={campo} />
              </label>
              <fieldset>
                <legend className="mb-1.5 text-sm font-semibold">Tipo</legend>
                <div className="grid grid-cols-2 gap-1.5">
                  {([["album", "Álbum"], ["seccao", "Secção"]] as const).map(([valor, nome]) => (
                    <label key={valor} className="flex min-h-11 cursor-pointer items-center justify-center rounded-campo border-[1.5px] border-borda-campo font-semibold has-checked:border-patina has-checked:bg-patina has-checked:text-parede has-focus-visible:outline-3 has-focus-visible:outline-foco">
                      <input type="radio" name="tipo" value={valor} defaultChecked={(album?.tipo ?? "album") === valor} className="sr-only" />
                      {nome}
                    </label>
                  ))}
                </div>
              </fieldset>
              <button type="submit" className={`${botao()} mt-1`}>
                {album ? "Guardar alterações" : "Criar"}
              </button>
              <Dialog.Close className={botao({ tipo: "secundario" })}>Cancelar</Dialog.Close>
            </form>

            {album && (
              <AlertDialog.Root>
                <AlertDialog.Trigger className="min-h-11 font-semibold text-cobre underline">Apagar {album.tipo === "album" ? "álbum" : "secção"}</AlertDialog.Trigger>
                <AlertDialog.Portal>
                  <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-tinta/55" />
                  <AlertDialog.Popup className={FOLHA}>
                    <AlertDialog.Title className="titulo text-2xl">Apagar {album.nome}?</AlertDialog.Title>
                    <AlertDialog.Description className="text-texto-2">
                      As moedas não são apagadas.{" "}
                      {moedas > 0 && `${contagem(moedas)} ${moedas === 1 ? "fica" : "ficam"} sem álbum.`}
                    </AlertDialog.Description>
                    <AlertDialog.Close className={botao({ tipo: "apagar" })} onClick={() => terminar()}>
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
      <span role="status" className="sr-only">
        {aviso}
      </span>
      {aviso && (
        <span aria-hidden="true" className="fixed inset-x-4 bottom-[calc(96px+env(safe-area-inset-bottom))] z-30 rounded-botao bg-tinta px-4 py-3 text-center text-sm text-parede desk:right-6 desk:bottom-6 desk:left-auto">
          {aviso}
        </span>
      )}
    </>
  );
}
