"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { CloudRain, Flame, Move3d, Volume2, VolumeX } from "lucide-react";
import type { CampfireAudio } from "../lib/campfire-audio";

const ForestScene = dynamic(() => import("./ForestScene"), { ssr: false });

/**
 * El Ritual de la Fogata: experiencia 3D inmersiva del album I.
 * Monta la escena solo dentro de una ventana cercana al viewport (rootMargin 450px)
 * para evitar contextos WebGL simultaneos y gestiona el audio procedimental.
 */
export default function ForestSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const audioRef = useRef<CampfireAudio | null>(null);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [rainOn, setRainOn] = useState(false);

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

  useEffect(() => {
    const onStoke = () => audioRef.current?.stoke();
    window.addEventListener("nolo:fire-stoke", onStoke);
    return () => {
      window.removeEventListener("nolo:fire-stoke", onStoke);
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const toggleSound = async () => {
    if (!audioRef.current) {
      const { CampfireAudio } = await import("../lib/campfire-audio");
      audioRef.current = new CampfireAudio();
    }
    if (soundOn) {
      audioRef.current.pause();
      setSoundOn(false);
    } else {
      await audioRef.current.resume();
      audioRef.current.setRain(rainOn);
      setSoundOn(true);
    }
  };

  const toggleRain = () => {
    const next = !rainOn;
    setRainOn(next);
    audioRef.current?.setRain(next);
  };

  return (
    <section
      ref={sectionRef}
      id="fogata-ritual"
      aria-label="El ritual de la fogata: bosque interactivo en 3D"
      className="relative h-[100svh] w-full overflow-hidden border-t-2 border-nolo-olive bg-nolo-void"
    >
      {mounted && <ForestScene onReady={() => setReady(true)} rain={rainOn} />}

      <div
        className={`pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-nolo-void transition-opacity duration-500 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      >
        <Flame className="h-10 w-10 animate-pulse text-nolo-fogata" />
        <p className="font-label text-xs uppercase tracking-[0.2em] text-nolo-light">
          Encendiendo la fogata...
        </p>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 bg-gradient-to-b from-nolo-void to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-nolo-void to-transparent" />

      <div className="pointer-events-none absolute inset-x-0 top-20 z-20 flex flex-col items-center gap-2 px-6 text-center">
        <span className="border-2 border-nolo-fogata bg-nolo-void px-3 py-1 font-label text-xs uppercase tracking-[0.2em] text-nolo-fogata">
          Ritual I — Fogata
        </span>
        <h2 className="bg-nolo-void px-4 py-1 font-display text-4xl uppercase text-nolo-light sm:text-6xl">
          El Refugio
        </h2>
        <p className="bg-nolo-void/90 px-3 py-1 font-hand text-base text-nolo-light sm:text-xl">
          &ldquo;Si arde, es porque estás vivo.&rdquo;
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-6 z-20 flex flex-col items-center gap-3 px-6">
        <div className="pointer-events-none flex items-center gap-3 border-2 border-nolo-olive bg-nolo-void px-4 py-2">
          <Move3d className="h-4 w-4 shrink-0 text-nolo-fogata" />
          <span className="hidden font-label text-xs uppercase tracking-widest text-nolo-light sm:inline">
            Arrastra para mirar · Rueda para acercarte · Toca la fogata para avivarla
          </span>
          <span className="font-label text-xs uppercase tracking-widest text-nolo-light sm:hidden">
            Desliza · Pellizca · Toca el fuego
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            className={`flex cursor-pointer items-center gap-3 border-2 px-5 py-3 font-label text-xs font-bold uppercase tracking-[0.16em] transition-transform active:scale-95 ${
              soundOn
                ? "border-nolo-fogata bg-nolo-fogata text-nolo-void"
                : "border-nolo-light bg-nolo-void text-nolo-light hover:bg-nolo-light hover:text-nolo-void"
            }`}
          >
            {soundOn ? (
              <>
                <Volume2 className="h-4 w-4" /> Silenciar fogata
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4" /> Escuchar la fogata
              </>
            )}
          </button>
          <button
            type="button"
            onClick={toggleRain}
            aria-pressed={rainOn}
            className={`flex cursor-pointer items-center gap-3 border-2 px-5 py-3 font-label text-xs font-bold uppercase tracking-[0.16em] transition-transform active:scale-95 ${
              rainOn
                ? "border-nolo-corcel bg-nolo-corcel text-nolo-void"
                : "border-nolo-light bg-nolo-void text-nolo-light hover:bg-nolo-light hover:text-nolo-void"
            }`}
          >
            <CloudRain className="h-4 w-4" />
            {rainOn ? "Despejar el cielo" : "Invocar la lluvia"}
          </button>
        </div>
      </div>
    </section>
  );
}
