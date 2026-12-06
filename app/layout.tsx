import type { Metadata, Viewport } from "next";
import {
  Archivo,
  Cinzel,
  Permanent_Marker,
  Sedgwick_Ave,
  Special_Elite,
} from "next/font/google";
import "./globals.css";
import "./codice.css";

const permanentMarker = Permanent_Marker({
  variable: "--font-permanent-marker",
  subsets: ["latin"],
  weight: "400",
});

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const specialElite = Special_Elite({
  variable: "--font-special-elite",
  subsets: ["latin"],
  weight: "400",
});

const sedgwick = Sedgwick_Ave({
  variable: "--font-sedgwick",
  subsets: ["latin"],
  weight: "400",
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
