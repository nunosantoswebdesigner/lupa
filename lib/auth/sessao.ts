import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "./server";

/** Quem está com sessão iniciada. Sem sessão, vai para /entrar. */
export const exigirUtilizador = cache(async () => {
  const { data } = await auth.getSession();
  const u = data?.user;
  if (!u) redirect("/entrar");
  return { id: u.id, nome: u.name || u.email, email: u.email };
});
