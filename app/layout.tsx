import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Figtree } from "next/font/google";
import "./globals.css";

const titulo = Familjen_Grotesk({ variable: "--fonte-titulo", subsets: ["latin"] });
const texto = Figtree({ variable: "--fonte-texto", subsets: ["latin"] });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export const metadata: Metadata = {
  title: { default: "Lupa", template: "%s | Lupa" },
  description: "A tua coleção de moedas antigas.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-PT" className={`${titulo.variable} ${texto.variable}`}>
      <body>{children}</body>
    </html>
  );
}
