import { Menu } from "@/components/lupa/Menu";
import { obterUtilizador } from "@/lib/dados";

// Depende de quem tem sessão: nunca é gerado no build.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const utilizador = await obterUtilizador();

  return (
    <div className="min-h-dvh desk:grid desk:grid-cols-[220px_minmax(0,1fr)]">
      {/* O menu vem depois no mobile (fixo em baixo) e à esquerda no desktop. */}
      <Menu nome={utilizador.nome} />
      <main className="flex min-h-dvh min-w-0 flex-col pb-[calc(84px+env(safe-area-inset-bottom))] desk:pb-0">
        {children}
      </main>
    </div>
  );
}
