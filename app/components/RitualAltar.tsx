"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  Bird,
  CloudLightning,
  CloudRain,
  Compass,
  Eye,
  Flame,
  Maximize2,
  Moon,
  Move3d,
  Volume2,
  VolumeX,
  Wind,
  X,
} from "lucide-react";
import type { CampfireAudio, RitualSfxKind, WeatherMode } from "../lib/campfire-audio";
import type { ForestFocusTarget } from "./ForestScene";

const ForestScene = dynamic(() => import("./ForestScene"), { ssr: false });
const RitualScene = dynamic(() => import("./RitualScene"), { ssr: false });

export type RitualVariant = "fogata" | "corcel" | "phoenix";

const FOREST_FOCUS_ITEMS: { id: ForestFocusTarget; label: string }[] = [
  { id: "overview", label: "Claro" },
  { id: "fogata", label: "Fogata" },
  { id: "vulpes", label: "Vulpes" },
  { id: "ciervo", label: "Ciervo" },
  { id: "buho", label: "Buho" },
];

const WEATHER_ORDER: WeatherMode[] = ["clear", "rain", "storm"];
const WEATHER_LABEL: Record<WeatherMode, string> = {
  clear: "Noche clara",
  rain: "Lluvia",
  storm: "Tormenta",
};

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
    inlineHint: "Toca los guardianes o guia las luciernagas con el cursor",
    expandedHint: "Arrastra para girar · Rueda para acercar · Enfoca cada guardian del claro",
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
    inlineHint: "Toca al corcel para espolear · Toca la llanura para invocar relampagos",
    expandedHint: "Arrastra para rodear · Toca el suelo para relampagos · Activa Seguir Corcel",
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
    inlineHint: "Mueve el cursor para guiar el vuelo · Toca al phoenix para nova",
    expandedHint: "Mueve el cursor por el cielo para dirigir el alabeo · Toca al ave para renacer",
    Icon: Bird,
    ActionIcon: Flame,
  },
};

export default function RitualAltar({ variant }: { variant: RitualVariant }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<CampfireAudio | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const albumAudioRef = useRef(false);
  const soundOnRef = useRef(false);

  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [weather, setWeather] = useState<WeatherMode>("clear");
  const [focusTarget, setFocusTarget] = useState<ForestFocusTarget>("overview");
  const [followCam, setFollowCam] = useState(false);
  const [guideFlight, setGuideFlight] = useState(true);
  const [feedback, setFeedback] = useState<{ label: string; lore?: string } | null>(null);

  soundOnRef.current = soundOn;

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

  // Lectura de confirmacion, lore y sincronizacion de modo de camara
  useEffect(() => {
    const onFeedback = (ev: Event) => {
      const detail = (
        ev as CustomEvent<{
          variant?: RitualVariant;
          target?: ForestFocusTarget;
          label?: string;
          lore?: string;
        }>
      ).detail;
      if (!detail || detail.variant !== variant || !detail.label) return;
      if (variant === "fogata" && detail.target) {
        setFocusTarget(detail.target);
      }
      setFeedback({ label: detail.label, lore: detail.lore });
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = window.setTimeout(() => {
        setFeedback(null);
      }, 4800);
    };
    const onCamSync = (ev: Event) => {
      const detail = (ev as CustomEvent<{ variant?: RitualVariant; mode?: string }>).detail;
      if (detail?.variant === "corcel" && variant === "corcel") {
        setFollowCam(detail.mode === "follow");
      }
    };
    const onAudioActive = (ev: Event) => {
      const detail = (ev as CustomEvent<{ source?: string; active?: boolean }>).detail;
      if (detail?.source === "album") {
        albumAudioRef.current = Boolean(detail.active);
      }
    };
    const onSfx = async (ev: Event) => {
      const detail = (ev as CustomEvent<{ variant?: RitualVariant; kind?: RitualSfxKind }>).detail;
      if (!detail || detail.variant !== variant || !detail.kind) return;
      if (variant === "fogata" && soundOnRef.current && audioRef.current) {
        audioRef.current.playSfx(detail.kind);
      } else if (albumAudioRef.current) {
        const { playStandaloneRitualSfx } = await import("../lib/campfire-audio");
        playStandaloneRitualSfx(detail.kind);
      }
    };
    window.addEventListener("nolo:interaction-feedback", onFeedback);
    window.addEventListener("nolo:camera-mode-sync", onCamSync);
    window.addEventListener("nolo:audio-active", onAudioActive);
    window.addEventListener("nolo:sfx", onSfx);
    return () => {
      window.removeEventListener("nolo:interaction-feedback", onFeedback);
      window.removeEventListener("nolo:camera-mode-sync", onCamSync);
      window.removeEventListener("nolo:audio-active", onAudioActive);
      window.removeEventListener("nolo:sfx", onSfx);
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

  const selectForestFocus = (target: ForestFocusTarget) => {
    setFocusTarget(target);
    window.dispatchEvent(
      new CustomEvent("nolo:focus-target", { detail: { variant: "fogata", target } })
    );
  };

  const toggleFollowCam = () => {
    const next = !followCam;
    setFollowCam(next);
    window.dispatchEvent(
      new CustomEvent("nolo:camera-mode", {
        detail: { variant: "corcel", mode: next ? "follow" : "orbit" },
      })
    );
  };

  const toggleGuideFlight = () => {
    const next = !guideFlight;
    setGuideFlight(next);
    window.dispatchEvent(
      new CustomEvent("nolo:camera-mode", {
        detail: { variant: "phoenix", mode: next ? "guide" : "free" },
      })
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
      audioRef.current.setWeather(weather);
      setSoundOn(true);
    }
  };

  const cycleWeather = () => {
    if (variant !== "fogata") return;
    const idx = WEATHER_ORDER.indexOf(weather);
    const next = WEATHER_ORDER[(idx + 1) % WEATHER_ORDER.length];
    setWeather(next);
    audioRef.current?.setWeather(next);
    setFeedback({
      label: `Atmosfera · ${WEATHER_LABEL[next]}`,
      lore:
        next === "storm"
          ? "Tormenta electrica en la cordillera: relampagos y viento sobre el claro."
          : next === "rain"
            ? "Lluvia fina cayendo sobre las brasas humedas."
            : "Cielo despejado bajo las estrellas de Pereira.",
    });
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 3800);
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
                weather={weather}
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
          <div className="c-altar__top-stack">
            <div className="c-altar__top-meta">
              <span className="c-altar__seal">{meta.seal}</span>
              {feedback ? (
                <span className="c-altar__feedback" role="status" aria-live="polite">
                  {feedback.label}
                </span>
              ) : null}
            </div>
            {feedback?.lore ? (
              <p className="c-altar__lore">{feedback.lore}</p>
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
          <div className="c-altar__bottom-left">
            {variant === "fogata" ? (
              <div className="c-altar__focus-bar" role="group" aria-label="Enfocar guardianes del claro">
                {FOREST_FOCUS_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`c-altar__focus-pill${focusTarget === item.id ? " is-active" : ""}`}
                    onClick={() => selectForestFocus(item.id)}
                    aria-pressed={focusTarget === item.id}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : null}
            <p className="c-altar__hint">
              <Move3d size={14} />
              <span>{expanded ? meta.expandedHint : meta.inlineHint}</span>
            </p>
          </div>

          <div className="c-altar__audio">
            <button
              type="button"
              className="c-btn c-btn--ghost"
              onClick={triggerRitualAction}
            >
              <ActionIcon size={14} />
              <span>{meta.actionLabel}</span>
            </button>

            {variant === "corcel" ? (
              <button
                type="button"
                className={`c-btn c-btn--ghost${followCam ? " is-on" : ""}`}
                onClick={toggleFollowCam}
                aria-pressed={followCam}
              >
                <Eye size={14} />
                <span>{followCam ? "Vista libre" : "Seguir corcel"}</span>
              </button>
            ) : null}

            {variant === "phoenix" ? (
              <button
                type="button"
                className={`c-btn c-btn--ghost${guideFlight ? " is-on" : ""}`}
                onClick={toggleGuideFlight}
                aria-pressed={guideFlight}
              >
                <Compass size={14} />
                <span>{guideFlight ? "Vuelo guiado" : "Espiral libre"}</span>
              </button>
            ) : null}

            {variant === "fogata" ? (
              <>
                <button
                  type="button"
                  className={`c-btn c-btn--ghost${soundOn ? " is-on" : ""}`}
                  onClick={toggleSound}
                  aria-pressed={soundOn}
                >
                  {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
                  <span>{soundOn ? "Pausar audio" : "Escuchar claro"}</span>
                </button>
                <button
                  type="button"
                  className={`c-btn c-btn--ghost${weather !== "clear" ? " is-on" : ""}`}
                  onClick={cycleWeather}
                >
                  {weather === "storm" ? (
                    <CloudLightning size={14} />
                  ) : (
                    <CloudRain size={14} />
                  )}
                  <span>Clima: {WEATHER_LABEL[weather]}</span>
                </button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
