"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { auth, codigoPorEmail } from "../auth/server";
import { exigirUtilizador } from "../auth/sessao";
import { db } from "../db";
import { album, moeda } from "../db/schema";
import { texto } from "./validar";

/** Um email sem conta também dá sucesso: o erro só aparece quando o envio falha. */
export async function pedirCodigo(email: string) {
  const { error } = await codigoPorEmail.emailOtp.sendVerificationOtp({ email: email.trim().toLowerCase(), type: "sign-in" });
  if (error) {
    console.error("Envio do código:", error.status, error.message);
    return { erro: "Não foi possível enviar o código. Tenta outra vez daqui a pouco." };
  }
}

export async function entrar(email: string, codigo: string) {
  const { data, error } = await codigoPorEmail.signIn.emailOtp({ email: email.trim().toLowerCase(), otp: codigo });
  if (error || !data) return { erro: "O código está errado ou já passou do prazo." };

  // As boas-vindas só aparecem enquanto a coleção não tem nada.
  const id = data.user.id;
  const [m, a] = await Promise.all([
    db.select({ id: moeda.id }).from(moeda).where(eq(moeda.utilizadorId, id)).limit(1),
    db.select({ id: album.id }).from(album).where(eq(album.utilizadorId, id)).limit(1),
  ]);
  redirect(m.length || a.length ? "/" : "/boas-vindas");
}

async function mudarNome(dados: FormData) {
  await exigirUtilizador();
  const name = texto(dados, "nome", 80);
  if (name) {
    const { error } = await auth.updateUser({ name });
    if (error) console.error("Mudar o nome:", error.status, error.message);
  }
  revalidatePath("/", "layout");
}

export async function guardarPerfil(dados: FormData) {
  await mudarNome(dados);
  redirect("/opcoes");
}

export async function concluirBoasVindas(dados: FormData) {
  await mudarNome(dados);
  redirect("/");
}

export async function sair() {
  await auth.signOut();
  redirect("/entrar");
}
