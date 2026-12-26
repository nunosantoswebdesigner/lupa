"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";

import { botao, campo } from "../botao";

/**
 * Entrada só com código enviado por email.
 * Nesta fase é simulada: não envia nada e aceita qualquer código de 6 algarismos.
 */
export function Entrada() {
  return (
    <Suspense>
      <Passos />
    </Suspense>
  );
}

function Passos() {
  const router = useRouter();
  // ?passo=codigo abre logo o segundo ecrã, para o poder rever.
  const inicial = useSearchParams().get("passo") === "codigo";
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(inicial);
  const [codigo, setCodigo] = useState("");
  const [reenviado, setReenviado] = useState(false);

  function pedir(e: FormEvent) {
    e.preventDefault();
    setEnviado(true);
  }

  function entrar(e: FormEvent) {
    e.preventDefault();
    router.push("/boas-vindas");
  }

  if (!enviado) {
    return (
      <form onSubmit={pedir} className="flex flex-col gap-4">
        <p className="text-texto-2">A tua coleção de moedas antigas.</p>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Email
          <input type="email" required autoComplete="email" placeholder="nome@exemplo.pt" value={email} onChange={(e) => setEmail(e.target.value)} className={campo} />
        </label>
        <button type="submit" className={botao()}>
          Enviar código de entrada
        </button>
        <p className="text-sm text-texto-2">Não há palavra-passe. Recebes um código no email e entras com ele.</p>
      </form>
    );
  }

  return (
    <form onSubmit={entrar} className="flex flex-col gap-4">
      <p role="status">
        Vê o teu email. Escreve o código de 6 algarismos que enviámos{email && <> para <strong className="font-semibold break-all">{email}</strong></>}.
      </p>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Código
        <input
          required
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          title="6 algarismos"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
          className={`${campo} h-14 text-center text-2xl tracking-[0.5em]`}
        />
      </label>
      <button type="submit" className={botao()}>
        Entrar
      </button>
      <button
        type="button"
        className={botao({ tipo: "secundario" })}
        onClick={() => {
          setEnviado(false);
          setCodigo("");
          setReenviado(false);
        }}
      >
        Usar outro email
      </button>
      <button type="button" className="min-h-11 text-sm font-semibold text-patina-escura underline" onClick={() => setReenviado(true)}>
        Enviar novo código
      </button>
      <p role="status" className="text-center text-sm text-texto-2">
        {reenviado && "Enviámos um novo código."}
      </p>
    </form>
  );
}
