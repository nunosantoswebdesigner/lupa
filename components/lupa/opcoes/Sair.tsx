import { sair } from "@/lib/acoes/conta";
import { Icone } from "../Icone";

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
