import { cva } from "class-variance-authority";

/** Classes dos botões. Servem em <button> e em <Link>. */
export const botao = cva(
  "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-botao px-[22px] text-base font-semibold transition-colors disabled:opacity-50",
  {
    variants: {
      tipo: {
        principal: "bg-patina text-parede hover:bg-patina-hover",
        secundario: "border-[1.5px] border-borda-campo bg-parede text-tinta hover:bg-feltro",
        apagar: "bg-cobre text-parede hover:brightness-90",
      },
    },
    defaultVariants: { tipo: "principal" },
  },
);

export const campo =
  "h-12 w-full rounded-campo border-[1.5px] border-borda-campo bg-parede px-3 text-base font-normal text-tinta";
