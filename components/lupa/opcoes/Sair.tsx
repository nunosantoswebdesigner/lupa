import { redirect } from "next/navigation";

import { Icone } from "../Icone";

async function sair() {
  "use server";
  // Fase de layout: ainda não há sessão para terminar.
  redirect("/entrar");
}

export function Sair() {
  return (
    <form action={sair}>
      <button type="submit" className="flex min-h-12 items-center gap-3.5 px-1 font-semibold text-cobre">
        <Icone nome="sair" />
        Sair
      </button>
    </form>
  );
}
