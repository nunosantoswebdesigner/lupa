"use client";

import type { ButtonHTMLAttributes } from "react";
import { useFormStatus } from "react-dom";

import { Rodinha } from "./Rodinha";

/** Botão de um formulário com ação no servidor: fica parado e a rodar até acabar. */
export function BotaoSubmeter({ children, disabled, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || disabled} aria-busy={pending} {...props}>
      {pending && <Rodinha />}
      {children}
    </button>
  );
}
