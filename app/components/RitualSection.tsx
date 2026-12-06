"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Bird, Moon, Move3d } from "lucide-react";

const RitualScene = dynamic(() => import("./RitualScene"), { ssr: false });

const CONTENT = {
  corcel: {
    id: "corcel-ritual",
    label: "Ritual II — Corcel",
    title: "La Batalla",
    quote: "“Seguir en movimiento aun cuando el camino arde.”",
    accentText: "text-nolo-corcel",
    accentBorder: "border-nolo-corcel",
    icon: Moon,
    loading: "Ensillando el corcel...",
  },
  phoenix: {
    id: "phoenix-ritual",
    label: "Ritual III — Phoenix",
    title: "Renacer",
    quote: "“Morir para volver a encender las alas.”",
    accentText: "text-nolo-phoenix",
    accentBorder: "border-nolo-phoenix",
    icon: Bird,
    loading: "Encendiendo las alas...",
  },
} as const;

/** Seccion inmersiva de los rituales II y III con montaje acotado al viewport. */
export default function RitualSection({
  variant,
}: {
  variant: keyof typeof CONTENT;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const content = CONTENT[variant];
  const Icon = content.icon;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMounted(true);
        } else {
          setMounted(false);
          setReady(false);
        }
      },
      { rootMargin: "450px 0px" }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id={content.id}
      aria-label={`${content.label}: escena interactiva en 3D`}
      className="relative h-[100svh] w-full overflow-hidden border-t-2 border-nolo-olive bg-nolo-void"
    >
      {mounted && <RitualScene variant={variant} onReady={() => setReady(true)} />}

      <div
        className={`pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-nolo-void transition-opacity duration-500 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      >
        <Icon className={`h-10 w-10 animate-pulse ${content.accentText}`} />
        <p className="font-label text-xs uppercase tracking-[0.2em] text-nolo-light">
          {content.loading}
        </p>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 bg-gradient-to-b from-nolo-void to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-nolo-void to-transparent" />

      <div className="pointer-events-none absolute inset-x-0 top-20 z-20 flex flex-col items-center gap-2 px-6 text-center">
        <span
          className={`border-2 ${content.accentBorder} bg-nolo-void px-3 py-1 font-label text-xs uppercase tracking-[0.2em] ${content.accentText}`}
        >
          {content.label}
        </span>
        <h2 className="bg-nolo-void px-4 py-1 font-display text-4xl uppercase text-nolo-light sm:text-6xl">
          {content.title}
        </h2>
        <p className="bg-nolo-void/90 px-3 py-1 font-hand text-base text-nolo-light sm:text-xl">
          {content.quote}
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-6 z-20 flex justify-center px-6">
        <div className="pointer-events-none flex items-center gap-3 border-2 border-nolo-olive bg-nolo-void px-4 py-2">
          <Move3d className={`h-4 w-4 shrink-0 ${content.accentText}`} />
          <span className="font-label text-xs uppercase tracking-widest text-nolo-light">
            Arrastra para mirar · Rueda o pellizca para acercarte
          </span>
        </div>
      </div>
    </section>
  );
}
