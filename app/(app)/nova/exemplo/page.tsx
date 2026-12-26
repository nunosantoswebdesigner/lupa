import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Fluxo } from "@/components/lupa/nova/Fluxo";

/** Só em desenvolvimento. */
export default function Exemplo() {
  if (process.env.NODE_ENV === "production") notFound();
  const albuns = [{ id: "album-1", nome: "Álbum 1", tipo: "album" as const, ordem: 1 }];

  return (
    <Suspense>
      <Fluxo albuns={albuns} porAlbum={{}} igual="Álbum 1, página 1, estado Muito bom" />
    </Suspense>
  );
}
