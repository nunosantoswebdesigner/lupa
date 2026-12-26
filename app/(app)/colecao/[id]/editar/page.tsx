import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { botao, campo } from "@/components/lupa/botao";
import { Fotos } from "@/components/lupa/ficha/Fotos";
import { Icone } from "@/components/lupa/Icone";
import { SeletorEstado } from "@/components/lupa/SeletorEstado";
import { obterAlbuns, obterMoedas } from "@/lib/dados";
import { ano } from "@/lib/dados/formatar";

export const metadata: Metadata = { title: "Editar moeda" };

const ETIQUETA = "flex flex-col gap-1.5 text-sm font-semibold";

export default async function Editar({ params }: PageProps<"/colecao/[id]/editar">) {
  const { id } = await params;
  const [moedas, albuns] = await Promise.all([obterMoedas(), obterAlbuns()]);
  const moeda = moedas.find((m) => m.id === id);
  if (!moeda) notFound();

  async function guardar() {
    "use server";
    // Fase de layout: as alterações ainda não são guardadas.
    redirect(`/colecao/${id}`);
  }

  return (
    // No telemóvel ocupa o ecrã todo, sem o menu.
    <div className="flex flex-col bg-parede max-desk:fixed max-desk:inset-0 max-desk:z-30 max-desk:overflow-y-auto desk:min-h-dvh min-[1100px]:grid min-[1100px]:grid-cols-2">
      <header className="flex items-center gap-2 px-3 pt-[calc(16px+env(safe-area-inset-top))] pb-3 desk:hidden">
        <Link href={`/colecao/${id}`} aria-label="Voltar à ficha" className="flex size-11 items-center justify-center rounded-full">
          <Icone nome="voltar" />
        </Link>
        <p className="titulo text-xl">Editar moeda</p>
      </header>

      <div className="flex flex-col gap-8 bg-feltro p-8 max-desk:hidden">
        <h1 className="titulo text-[38px]">Editar moeda</h1>
        <Fotos frente={moeda.fotoFrente} verso={moeda.fotoVerso} />
      </div>

      <form action={guardar} className="flex flex-1 flex-col">
        <div className="flex flex-col gap-4 px-5 pt-1 pb-6 desk:grid desk:grid-cols-3 desk:content-start desk:gap-x-3.5 desk:gap-y-[18px] desk:p-8 [&>*]:min-w-0">
          <label className={`${ETIQUETA} desk:order-4 desk:col-span-3 desk:border-t desk:border-linha desk:pt-[18px]`}>
            Nome
            <input name="nome" required defaultValue={moeda.nome} className={campo} />
          </label>
          <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-3.5 desk:contents">
            <label className={`${ETIQUETA} desk:order-1`}>
              País
              <input name="pais" defaultValue={moeda.pais ?? ""} className={campo} />
            </label>
            <label className={`${ETIQUETA} desk:order-3`}>
              Ano
              <input name="ano" defaultValue={ano(moeda)} className={campo} />
            </label>
          </div>
          <label className={`${ETIQUETA} desk:order-2`}>
            Valor facial
            <input name="valorFacial" defaultValue={moeda.valorFacial ?? ""} className={campo} />
          </label>
          <div className="desk:order-5 desk:col-span-3">
            <SeletorEstado inicial={moeda.estado} />
          </div>
          <label className={`${ETIQUETA} desk:order-6 desk:col-span-3`}>
            Álbum ou secção
            <select name="album" defaultValue={moeda.albumId ?? ""} className={campo}>
              {albuns.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nome}
                </option>
              ))}
              <option value="">Sem álbum</option>
            </select>
          </label>
          <label className={`${ETIQUETA} desk:order-7 desk:col-span-3`}>
            Notas
            <textarea name="notas" rows={3} defaultValue={moeda.notas ?? ""} className={`${campo} h-auto py-2`} />
          </label>
        </div>

        <div className="sticky bottom-0 mt-auto flex gap-2.5 border-t border-linha bg-parede px-5 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))] desk:static desk:border-0 desk:px-8 desk:pb-8">
          <button type="submit" className={`${botao()} max-desk:flex-1`}>
            Guardar alterações
          </button>
          <Link href={`/colecao/${id}`} className={`${botao({ tipo: "secundario" })} max-desk:hidden`}>
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
