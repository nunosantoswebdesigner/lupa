import { cn } from "@/lib/utils";
import { Cavidade } from "./Cavidade";

type Props = {
  /** 12 lugares; null é um lugar vazio. */
  lugares: ({ fotoFrente: string | null; nome: string } | null)[];
  destaque?: number;
  className?: string;
};

/** Folha de álbum de 3 colunas por 4 linhas. */
export function PaginaAlbum({ lugares, destaque, className }: Props) {
  return (
    <ul className={cn("grid w-full grid-cols-3 gap-3.5 rounded-[4px] bg-parede p-5", className)}>
      {lugares.map((m, i) => (
        <li key={i}>
          <Cavidade foto={m?.fotoFrente} descricao={m?.nome} className={cn(i === destaque && "ring-4 ring-patina ring-offset-2")} />
        </li>
      ))}
    </ul>
  );
}
