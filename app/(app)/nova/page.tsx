import type { Metadata } from "next";

import { NovaMoeda } from "@/components/lupa/nova/NovaMoeda";
import { obterAlbuns, obterMoedas } from "@/lib/dados";

export const metadata: Metadata = { title: "Nova moeda" };

export default async function Nova() {
  const [albuns, moedas] = await Promise.all([obterAlbuns(), obterMoedas()]);
  return <NovaMoeda albuns={albuns} moedas={moedas} />;
}
