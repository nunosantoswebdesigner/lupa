import { cn } from "@/lib/utils";

type Props = {
  foto?: string | null;
  descricao?: string;
  className?: string;
};

/** Lugar redondo da moeda. Sem foto, fica vazio. */
export function Cavidade({ foto, descricao = "", className }: Props) {
  return (
    <div className={cn("aspect-square w-full rounded-full bg-cavidade p-[7%] shadow-cavidade", className)}>
      {foto && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={foto} alt={descricao} loading="lazy" className="size-full rounded-full object-cover" />
      )}
    </div>
  );
}
