import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./codice.css";

const permanentMarker = localFont({
  src: "./fonts/permanent-marker-latin.woff2",
  variable: "--font-permanent-marker",
  weight: "400",
  display: "swap",
});

const cinzel = localFont({
  src: "./fonts/cinzel-variable-latin.woff2",
  variable: "--font-cinzel",
  weight: "400 700",
  display: "swap",
});

const specialElite = localFont({
  src: "./fonts/special-elite-latin.woff2",
  variable: "--font-special-elite",
  weight: "400",
  display: "swap",
});

const sedgwick = localFont({
  src: "./fonts/sedgwick-ave-latin.woff2",
  variable: "--font-sedgwick",
  weight: "400",
  display: "swap",
});

const archivo = localFont({
  src: "./fonts/archivo-variable-latin.woff2",
  variable: "--font-archivo",
  weight: "400 700",
  display: "swap",
});

const SITE_URL = "https://nolo.releven.cc";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "NOLO CHAVES | Códice del Ciclo del Fuego · Pereira",
  description:
    "Nolo Chaves. Folk Rock Alternativo desde Pereira, Colombia. Códice del Ciclo del Fuego: Fogata, Corcel y Phoenix. Altares interactivos en 3D y universo visual Códice de Brasa.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: "/",
    siteName: "Nolo Chaves",
    title: "NOLO CHAVES · Códice del Ciclo del Fuego",
    description: "Folk Rock Alternativo desde Pereira, Colombia. Fogata, Corcel y Phoenix.",
    images: [{ url: "/assets/vulpes_portada.webp", width: 640, height: 640, alt: "Vulpes (Aguará Guazú) — Nolo Chaves" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NOLO CHAVES · El Ciclo del Fuego",
    description: "Códice de brasa y fuego desde Pereira, Colombia.",
    images: ["/assets/vulpes_portada.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#090A07",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${permanentMarker.variable} ${cinzel.variable} ${specialElite.variable} ${sedgwick.variable} ${archivo.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var c=document.documentElement.classList;c.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)c.add('mov')})()",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
