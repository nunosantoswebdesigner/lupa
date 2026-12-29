import { sair } from "@/lib/acoes/conta";
import { BotaoSubmeter } from "../BotaoSubmeter";
import { Icone } from "../Icone";

export function Sair() {
  return (
    <form action={sair}>
      <BotaoSubmeter className="flex min-h-12 items-center gap-3.5 px-1 font-semibold text-cobre disabled:opacity-50">
        <Icone nome="sair" />
        Sair
      </BotaoSubmeter>
    </form>
  );
}
