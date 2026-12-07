"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Bird, CloudRain, Flame, Maximize2, Moon, Move3d, Volume2, VolumeX, Wind, X } from "lucide-react";
import type { CampfireAudio } from "../lib/campfire-audio";

const ForestScene = dynamic(() => import("./ForestScene"), { ssr: false });
const RitualScene = dynamic(() => import("./RitualScene"), { ssr: false });

export type RitualVariant = "fogata" | "corcel" | "phoenix";

const ALTAR_META: Record<
  RitualVariant,
  {
    id: string;
    seal: string;
    title: string;
    loading: string;
    accentClass: string;
    actionLabel: string;
    inlineHint: string;
    expandedHint: string;
    Icon: typeof Flame;
    ActionIcon: typeof Flame;
  }
> = {
  fogata: {
    id: "fogata-ritual",
    seal: "RITUAL I · EL REFUGIO",
    title: "La Fogata en el Bosque",
    loading: "Encendiendo las brasas...",
    accentClass: "c-altar--fogata",
    actionLabel: "Avivar fuego",
    inlineHint: "Toca el fuego o los guardianes del claro · Arrastra para rodear",
    expandedHint: "Arrastra para girar · Rueda para acercar · Toca fogata, zorro, ciervo o buho",
    Icon: Flame,
    ActionIcon: Flame,
  },
  corcel: {
    id: "corcel-ritual",
    seal: "RITUAL II · LA BATALLA",
    title: "El Corcel en Penumbra",
    loading: "Convocando al corcel...",
    accentClass: "c-altar--corcel",
    actionLabel: "Espolear galope",
    inlineHint: "Toca al corcel para espolear su galope · Arrastra para rodear",
    expandedHint: "Arrastra para rodear la llanura · Rueda para acercar · Toca al corcel",
    Icon: Moon,
    ActionIcon: Wind,
  },
  phoenix: {
    id: "phoenix-ritual",
    seal: "RITUAL III · RENACER",
    title: "Vuelo del Phoenix",
    loading: "Encendiendo las alas...",
    accentClass: "c-altar--phoenix",
    actionLabel: "Impulsar vuelo",
    inlineHint: "Toca al phoenix para avivar su vuelo · Arrastra para rodear",
    expandedHint: "Arrastra para rodear el ascenso · Rueda para acercar · Toca al phoenix",
    Icon: Bird,
    ActionIcon: Flame,
  },
};

export default function RitualAltar({ variant }: { variant: RitualVariant }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<CampfireAudio | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [rainOn, setRainOn] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const meta = ALTAR_META[variant];
  const Icon = meta.Icon;
  const ActionIcon = meta.ActionIcon;

  // Montaje diferido por cercania al viewport para ahorrar contextos WebGL simultaneos
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || expanded) {
          setMounted(true);
        } else {
          setMounted(false);
          setReady(false);
        }
      },
      { rootMargin: "360px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [expanded]);

  // Manejo de modo santuario expandido y tecla Escape
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("nolo:ritual-modal", { detail: { open: expanded } }));
    document.body.style.overflow = expanded ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && expanded) setExpanded(false);
    };
    if (expanded) window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [expanded]);

  // Lectura de confirmacion al interactuar con los guardianes 3D o con los botones rituales
  useEffect(() => {
    const onFeedback = (ev: Event) => {
      const detail = (ev as CustomEvent<{ variant?: RitualVariant; label?: string }>).detail;
      if (!detail || detail.variant !== variant || !detail.label) return;
      setFeedback(detail.label);
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
      }, 3600);
    };
    window.addEventListener("nolo:interaction-feedback", onFeedback);
    return () => {
      window.removeEventListener("nolo:interaction-feedback", onFeedback);
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, [variant]);

  useEffect(() => {
    if (variant !== "fogata") return;
    const onStoke = () => audioRef.current?.stoke();
    window.addEventListener("nolo:fire-stoke", onStoke);
    return () => {
      window.removeEventListener("nolo:fire-stoke", onStoke);
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, [variant]);

  const triggerRitualAction = () => {
    window.dispatchEvent(
      new CustomEvent("nolo:ritual-action", { detail: { variant } })
    );
  };

  const toggleSound = async () => {
    if (variant !== "fogata") return;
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
    if (variant !== "fogata") return;
    const next = !rainOn;
    setRainOn(next);
    audioRef.current?.setRain(next);
  };

  return (
    <div
      ref={hostRef}
      id={meta.id}
      data-expanded={expanded ? "true" : "false"}
      className={`c-altar ${meta.accentClass}${expanded ? " is-expanded" : ""}`}
      aria-label={`${meta.seal}: altar interactivo en 3D`}
    >
      <div className="c-altar__stage">
        <div className={`c-altar__canvas-wrap${expanded ? " is-interactive" : ""}`}>
          {mounted &&
            (variant === "fogata" ? (
              <ForestScene
                onReady={() => setReady(true)}
                rain={rainOn}
                expanded={expanded}
              />
            ) : (
              <RitualScene
                variant={variant}
                onReady={() => setReady(true)}
                expanded={expanded}
              />
            ))}
        </div>

        <div className={`c-altar__curtain${ready ? " is-ready" : ""}`} aria-hidden={ready}>
          <Icon className="c-altar__spin" size={28} />
          <span>{meta.loading}</span>
        </div>

        <div className="c-altar__top">
          <div className="c-altar__top-meta">
            <span className="c-altar__seal">{meta.seal}</span>
            {feedback ? (
              <span className="c-altar__feedback" role="status" aria-live="polite">
                {feedback}
              </span>
            ) : null}
          </div>
          {expanded ? (
            <button
              type="button"
              className="c-btn c-btn--ghost"
              onClick={() => setExpanded(false)}
            >
              <X size={15} />
              <span>Cerrar ritual [ESC]</span>
            </button>
          ) : (
            <button
              type="button"
              className="c-btn c-btn--ember"
              onClick={() => setExpanded(true)}
            >
              <Maximize2 size={14} />
              <span>Entrar al ritual 3D</span>
            </button>
          )}
        </div>

        <div className="c-altar__bottom">
          <p className="c-altar__hint">
            <Move3d size={14} />
            <span>{expanded ? meta.expandedHint : meta.inlineHint}</span>
          </p>

          <div className="c-altar__audio">
            <button
              type="button"
              className="c-btn c-btn--ghost"
              onClick={triggerRitualAction}
            >
              <ActionIcon size={14} />
              <span>{meta.actionLabel}</span>
            </button>

            {variant === "fogata" ? (
              <>
                <button
                  type="button"
                  className={`c-btn c-btn--ghost${soundOn ? " is-on" : ""}`}
                  onClick={toggleSound}
                  aria-pressed={soundOn}
                >
                  {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
                  <span>{soundOn ? "Pausar fuego" : "Escuchar fuego"}</span>
                </button>
                <button
                  type="button"
                  className={`c-btn c-btn--ghost${rainOn ? " is-on" : ""}`}
                  onClick={toggleRain}
                  aria-pressed={rainOn}
                >
                  <CloudRain size={14} />
                  <span>{rainOn ? "Detener lluvia" : "Invocar lluvia"}</span>
                </button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
