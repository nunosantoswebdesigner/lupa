import { codigoPais } from "@/lib/paises";
import { cn } from "@/lib/utils";

/** Bandeira redonda, ao lado do nome do país. Sem país reconhecido, não mostra nada. */
export function Bandeira({ pais, className }: { pais: string | null | undefined; className?: string }) {
  const codigo = codigoPais(pais);
  if (!codigo) return null;
  return <span aria-hidden="true" className={cn(`fi fis fi-${codigo} size-5 flex-none rounded-full ring-1 ring-linha`, className)} />;
}
