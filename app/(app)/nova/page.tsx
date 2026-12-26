import type { Metadata } from "next";
import { Suspense } from "react";

import { Fluxo } from "@/components/lupa/nova/Fluxo";
import { obterAlbuns, obterMoedas } from "@/lib/dados";
import { posicaoNoAlbum } from "@/lib/dados/posicao";
import { NOME_ESTADO } from "@/lib/dados/tipos";

export const metadata: Metadata = { title: "Nova moeda" };

export default async function Nova() {
  const [albuns, moedas] = await Promise.all([obterAlbuns(), obterMoedas()]);

  const porAlbum = Object.fromEntries(
    albuns.map((a) => [
      a.id,
      moedas
        .filter((m) => m.albumId === a.id)
        .sort((x, y) => x.criadoEm.localeCompare(y.criadoEm))
        .map((m) => ({ fotoFrente: m.fotoFrente, nome: m.nome })),
    ]),
  );

  const outra = moedas.find((m) => m.id === "carlos");
  const posicao = outra && posicaoNoAlbum(moedas, outra);
  const album = albuns.find((a) => a.id === outra?.albumId);
  const igual = [album && posicao ? `${album.nome}, página ${posicao.pagina}` : "Sem álbum", outra?.estado && `em ${NOME_ESTADO[outra.estado]}`]
    .filter(Boolean)
    .join(", ");

  return (
    <Suspense>
      <Fluxo albuns={albuns} porAlbum={porAlbum} igual={igual} />
    </Suspense>
  );
}
