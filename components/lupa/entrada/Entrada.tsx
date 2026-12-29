"use client";

import { useState, useTransition, type FormEvent } from "react";

import { entrar as entrarComCodigo, pedirCodigo } from "@/lib/acoes/conta";
import { botao, campo } from "../botao";
import { Rodinha } from "../Rodinha";

/** Entrada só com o código enviado por email. */
export function Entrada() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [aviso, setAviso] = useState("");
  const [ocupado, iniciar] = useTransition();

  function pedir(e: FormEvent) {
    e.preventDefault();
    iniciar(async () => {
      const r = await pedirCodigo(email);
      setAviso(r?.erro ?? "");
      if (!r) setEnviado(true);
    });
  }

  function entrar(e: FormEvent) {
    e.preventDefault();
    setAviso("");
    iniciar(async () => {
      const r = await entrarComCodigo(email, codigo);
      if (r?.erro) setAviso(r.erro);
    });
  }

  if (!enviado) {
    return (
      <form onSubmit={pedir} className="flex flex-col gap-4">
        <p className="text-texto-2">A tua coleção de moedas antigas.</p>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Email
          <input type="email" required autoComplete="email" placeholder="nome@exemplo.pt" value={email} onChange={(e) => setEmail(e.target.value)} className={campo} />
        </label>
        <button type="submit" disabled={ocupado} className={botao()}>
          {ocupado && <Rodinha />}
          Enviar código de entrada
        </button>
        <p role="alert" className="text-sm font-semibold text-cobre empty:hidden">
          {aviso}
        </p>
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
      <button type="submit" disabled={ocupado} className={botao()}>
        {ocupado && <Rodinha />}
        Entrar
      </button>
      <button
        type="button"
        className={botao({ tipo: "secundario" })}
        onClick={() => {
          setEnviado(false);
          setCodigo("");
          setAviso("");
        }}
      >
        Usar outro email
      </button>
      <button type="button" disabled={ocupado} className="flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-patina-escura underline disabled:opacity-50" onClick={() =>
          iniciar(async () => {
            const r = await pedirCodigo(email);
            setAviso(r?.erro ?? "Enviámos um novo código.");
          })
        }
      >
        {ocupado && <Rodinha />}
        Enviar novo código
      </button>
      <p role="status" className="text-center text-sm text-texto-2">
        {aviso}
      </p>
    </form>
  );
}
