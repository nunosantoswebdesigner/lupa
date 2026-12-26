import { and, eq } from "drizzle-orm";

import { auth } from "@/lib/auth/server";
import { uuidValido } from "@/lib/acoes/validar";
import { db } from "@/lib/db";
import { moeda } from "@/lib/db/schema";
import { armazem } from "@/lib/fotos";

const nada = () => new Response("Não encontrado", { status: 404 });

/** Serve a versão quadrada de uma foto, só ao dono da moeda. */
export async function GET(_: Request, { params }: RouteContext<"/fotos/[id]/[lado]">) {
  const { id, lado } = await params;
  const { data } = await auth.getSession();
  if (!data?.user || !uuidValido(id) || (lado !== "frente" && lado !== "verso")) return nada();

  const [linha] = await db
    .select({ frente: moeda.fotoFrenteQuadrada, verso: moeda.fotoVersoQuadrada })
    .from(moeda)
    .where(and(eq(moeda.id, id), eq(moeda.utilizadorId, data.user.id)));
  const chave = linha?.[lado];
  if (!chave) return nada();

  const foto = await armazem().download(chave);
  return new Response(await foto.arrayBuffer(), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=3600" },
  });
}
