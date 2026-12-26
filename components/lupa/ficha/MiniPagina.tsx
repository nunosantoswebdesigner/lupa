import { cn } from "@/lib/utils";

/** Desenho pequeno que marca o lugar da moeda na página de 3 por 4. */
export function MiniPagina({ lugares, lugar }: { lugares: boolean[]; lugar: number }) {
  return (
    <div aria-hidden="true" className="grid flex-none grid-cols-3 gap-1 rounded-campo bg-feltro p-2.5">
      {lugares.map((ocupado, i) => (
        <span
          key={i}
          className={cn("size-[10px] rounded-full", i === lugar ? "bg-patina" : ocupado ? "bg-patina/40" : "border border-patina/40")}
        />
      ))}
    </div>
  );
}
