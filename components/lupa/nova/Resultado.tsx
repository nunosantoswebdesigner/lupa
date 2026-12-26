import { cn } from "@/lib/utils";
import { Icone, type NomeIcone } from "../Icone";

type Props = { icone: NomeIcone; titulo: string; texto: string; tom?: "bom" | "aviso" | "erro" };

/** Linha do resultado da leitura: ícone redondo, título e uma frase. */
export function Resultado({ icone, titulo, texto, tom = "bom" }: Props) {
  const fundo = { bom: "bg-patina", aviso: "bg-aviso", erro: "bg-cobre" }[tom];
  const cor = { bom: "text-patina", aviso: "text-aviso", erro: "text-cobre" }[tom];

  return (
    <div className="flex items-start gap-3">
      <span className={cn("flex size-8 flex-none items-center justify-center rounded-full text-parede", fundo)}>
        <Icone nome={icone} tamanho={18} />
      </span>
      <div>
        <p className={cn("text-lg leading-snug font-semibold", cor)}>{titulo}</p>
        <p className="text-[15px]">{texto}</p>
      </div>
    </div>
  );
}
