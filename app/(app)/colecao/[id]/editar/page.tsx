import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EditarMoeda } from "@/components/lupa/ficha/EditarMoeda";
import { obterAlbuns, obterMoedas } from "@/lib/dados";

export const metadata: Metadata = { title: "Editar moeda" };

export default async function Editar({ params }: PageProps<"/colecao/[id]/editar">) {
  const { id } = await params;
  const [moedas, albuns] = await Promise.all([obterMoedas(), obterAlbuns()]);
  const moeda = moedas.find((m) => m.id === id);
  if (!moeda) notFound();

  return <EditarMoeda moeda={moeda} albuns={albuns} />;
}
