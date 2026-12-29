import { auth } from "@/lib/auth/server";

// Protege as páginas e renova a sessão. A camada de dados volta a confirmar o utilizador.
export default auth.middleware({ loginUrl: "/entrar", publicRoutes: ["/entrar"] });

export const config = {
  // Ficam de fora os ficheiros que têm de abrir sem sessão.
  matcher: [
    "/((?!_next/static|_next/image|favicon|apple-touch-icon|manifest.webmanifest|sw.js|offline.html|og.png|sem-foto.svg|moedas/|icons/|splash/).*)",
  ],
};
