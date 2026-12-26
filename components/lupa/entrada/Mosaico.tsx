import { Cavidade } from "../Cavidade";

// null é um lugar vazio.
const DESENHOS = [
  "pesetas", "reis10", "escudos250", "centimos", "penny",
  "escudo", null, "reis960", "escudos10", null,
  "pataco", "carlos", null, "centimos", "pesetas",
  "reis10", null, "penny", "escudos10", "escudo",
  "centimos", "penny", "escudo", null, "reis960",
  "carlos", "reis2000", "denario", "pataco", "escudos250",
];

/** Tabuleiro decorativo do ecrã de entrada, com a lupa por cima. */
export function Mosaico() {
  return (
    <div aria-hidden="true" className="relative h-[min(410px,48dvh)] flex-none overflow-hidden bg-feltro desk:h-auto">
      <div className="absolute -top-[46px] -left-[62px] grid w-[640px] grid-cols-5 gap-3.5 desk:-top-[52px] desk:-left-[40px] desk:w-[1020px] desk:gap-[26px]">
        {DESENHOS.map((d, i) => (
          <Cavidade key={i} foto={d ? `/moedas/${d}-frente.svg` : null} />
        ))}
      </div>
      <div className="absolute top-[12%] left-1/2 -ml-[117px] size-[214px] desk:top-[20%] desk:left-[24%] desk:ml-0 desk:size-[410px]">
        <span className="absolute top-[84%] left-[80%] h-[12%] w-[70%] origin-left rotate-45 rounded-full bg-patina" />
        <div className="absolute inset-0 overflow-hidden rounded-full border-[16px] border-patina bg-cavidade shadow-[0_10px_26px_rgba(16,60,52,0.35)] desk:border-[28px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/moedas/carlos-frente.svg" alt="" className="absolute -top-[24%] -left-[28%] w-[158%] max-w-none" />
        </div>
      </div>
    </div>
  );
}
