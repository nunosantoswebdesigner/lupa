import { Cavidade } from "../Cavidade";
import { Rodinha } from "../Rodinha";

/** Espera enquanto a IA lê as fotos. */
export function ALer({ foto }: { foto: string | null }) {
  return (
    <div role="status" className="flex flex-1 flex-col items-center justify-center gap-6 bg-feltro px-6 text-center">
      <div className="relative w-[280px] max-w-full">
        <Cavidade foto={foto} />
        <span aria-hidden="true" className="absolute top-[30%] left-[42%] size-[50%] animate-pulse">
          <span className="absolute top-[80%] left-[80%] h-[18px] w-[55%] origin-left rotate-45 rounded-full bg-patina" />
          <span className="absolute inset-0 rounded-full border-[14px] border-patina bg-parede/20" />
        </span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Rodinha />
        <p className="titulo text-2xl">A ler a moeda</p>
        <p className="text-texto-2">Procuro o país, o ano e o valor facial. Espera um momento.</p>
      </div>
    </div>
  );
}
