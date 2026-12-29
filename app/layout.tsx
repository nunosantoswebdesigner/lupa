import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Figtree } from "next/font/google";
import "flag-icons/css/flag-icons.min.css";
import "./globals.css";
import { RegistarSW } from "@/components/lupa/RegistarSW";

const titulo = Familjen_Grotesk({ variable: "--fonte-titulo", subsets: ["latin"] });
const texto = Figtree({ variable: "--fonte-texto", subsets: ["latin"] });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://lupa-ivory.vercel.app"),
  title: { default: "Lupa", template: "%s | Lupa" },
  description: "A tua coleção de moedas antigas.",
  applicationName: "Lupa",
  manifest: "/manifest.webmanifest",
  robots: { index: false, follow: false },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    title: "Lupa",
    statusBarStyle: "default",
    startupImage: [
      {
        "url": "/splash/splash-1320x2868.png",
        "media": "(device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-1206x2622.png",
        "media": "(device-width: 402px) and (device-height: 874px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-1260x2736.png",
        "media": "(device-width: 420px) and (device-height: 912px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-1290x2796.png",
        "media": "(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-1179x2556.png",
        "media": "(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-1170x2532.png",
        "media": "(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-1284x2778.png",
        "media": "(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-1125x2436.png",
        "media": "(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-1242x2688.png",
        "media": "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-828x1792.png",
        "media": "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-750x1334.png",
        "media": "(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-2048x2732.png",
        "media": "(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-1668x2388.png",
        "media": "(device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-1668x2420.png",
        "media": "(device-width: 834px) and (device-height: 1210px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-2064x2752.png",
        "media": "(device-width: 1032px) and (device-height: 1376px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-1640x2360.png",
        "media": "(device-width: 820px) and (device-height: 1180px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-1620x2160.png",
        "media": "(device-width: 810px) and (device-height: 1080px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)"
      },
      {
        "url": "/splash/splash-1488x2266.png",
        "media": "(device-width: 744px) and (device-height: 1133px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)"
      }
    ],
  },
  // O iPhone só mostra os ecrãs de arranque com esta marca, que o Next já não escreve.
  other: { "apple-mobile-web-app-capable": "yes" },
  openGraph: { title: "Lupa", images: [{ url: "/og.png", width: 1200, height: 630 }] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-PT" className={`${titulo.variable} ${texto.variable}`}>
      <body>
        {children}
        <RegistarSW />
      </body>
    </html>
  );
}
