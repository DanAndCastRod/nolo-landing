"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AlbumId, AlbumPlayer } from "../lib/album-player";

type Album = {
  id: AlbumId;
  ritualHref: string;
  numeral: string;
  tab: string;
  word: string;
  subtitle: string;
  quote: string;
  cover: string;
  coverWidth: number;
  coverHeight: number;
  coverAlt: string;
  tracks: { name: string; duration: string }[];
};

const ALBUMS: Album[] = [
  {
    id: "fogata",
    ritualHref: "#fogata-ritual",
    numeral: "I de III · El Refugio",
    tab: "I. Fogata",
    word: "FOGATA",
    subtitle: "El Refugio",
    quote: "“El regreso a la raíz. Un llamado al pulso de la tierra.”",
    cover: "/assets/fogata_portada.png",
    coverWidth: 172,
    coverHeight: 172,
    coverAlt: "Portada del álbum Fogata",
    tracks: [
      { name: "01. Cenizas (Intro)", duration: "03:42" },
      { name: "02. Madera Seca", duration: "04:15" },
    ],
  },
  {
    id: "corcel",
    ritualHref: "#corcel-ritual",
    numeral: "II de III · La Batalla",
    tab: "II. Corcel",
    word: "CORCEL",
    subtitle: "La Batalla",
    quote: "“Resistencia pura. Seguir en movimiento aun cuando el camino arde.”",
    cover: "/assets/corcel_portada.png",
    coverWidth: 172,
    coverHeight: 173,
    coverAlt: "Portada del álbum Corcel",
    tracks: [
      { name: "01. Galope", duration: "03:10" },
      { name: "02. Azul Profundo", duration: "05:01" },
    ],
  },
  {
    id: "phoenix",
    ritualHref: "#phoenix-ritual",
    numeral: "III de III · Renacer",
    tab: "III. Phoenix",
    word: "PHOENIX",
    subtitle: "Renacer",
    quote: "“Morir para volver a encender las alas. Oro líquido.”",
    cover: "/assets/phoenix_portada.png",
    coverWidth: 172,
    coverHeight: 173,
    coverAlt: "Portada del álbum Phoenix",
    tracks: [{ name: "01. Alas de Fuego", duration: "04:20" }],
  },
];

export default function TrilogyCuts() {
  const playerRef = useRef<AlbumPlayer | null>(null);
  const [activeCut, setActiveCut] = useState(0);
  const [playing, setPlaying] = useState<{ album: AlbumId; track: number } | null>(null);

  useEffect(() => {
    const onCutChange = (e: Event) => {
      const idx = (e as CustomEvent<{ index: number }>).detail?.index;
      if (typeof idx === "number") setActiveCut(idx);
    };
    window.addEventListener("nolo:cut-change", onCutChange);
    return () => {
      window.removeEventListener("nolo:cut-change", onCutChange);
      playerRef.current?.dispose();
      playerRef.current = null;
    };
  }, []);

  const selectCut = (idx: number) => {
    setActiveCut(idx);
    const pin = document.querySelector<HTMLElement>(".n-cuts__pin");
    const cuts = document.querySelectorAll<HTMLElement>(".n-cut");
    if (pin) {
      pin.dataset.state = String(idx);
      pin.classList.remove("is-flash");
      void pin.offsetWidth;
      pin.classList.add("is-flash");
    }
    cuts.forEach((c, k) => c.classList.toggle("is-on", k === idx));
    if (!document.documentElement.classList.contains("mov")) {
      cuts[idx]?.scrollIntoView({ behavior: "auto", block: "start" });
    }
  };

  const togglePlay = async (album: AlbumId, trackIndex: number) => {
    if (!playerRef.current) {
      const { AlbumPlayer } = await import("../lib/album-player");
      playerRef.current = new AlbumPlayer();
    }
    if (playing && playing.album === album && playing.track === trackIndex) {
      playerRef.current.stop();
      setPlaying(null);
    } else {
      await playerRef.current.play(album, trackIndex);
      setPlaying({ album, track: trackIndex });
    }
  };

  return (
    <section className="n-cuts" id="trilogia" aria-labelledby="trilogia-t">
      <div className="n-cuts__pin" data-state={String(activeCut)}>
        <div className="n-cuts__bar">
          <h2 id="trilogia-t" className="n-cuts__title">
            El Ciclo del Fuego · Discografía
          </h2>
          <div className="n-cuts__tabs" role="group" aria-label="Capítulos de la trilogía">
            {ALBUMS.map((album, idx) => (
              <button
                key={album.id}
                type="button"
                className={`n-cuts__tab${activeCut === idx ? " is-active" : ""}`}
                aria-pressed={activeCut === idx}
                onClick={() => selectCut(idx)}
              >
                {album.tab}
              </button>
            ))}
          </div>
        </div>

        {ALBUMS.map((album, idx) => (
          <article key={album.id} className={`n-cut${idx === activeCut ? " is-on" : ""}`} data-cut={idx}>
            <div className="n-wrap n-cut__grid">
              <p className="n-cut__n">{album.numeral}</p>
              <h3 className="n-cut__word">{album.word}</h3>
              <div className="n-cut__text">
                <p className="n-cut__quote">{album.quote}</p>
                <ul className="n-cut__tracks">
                  {album.tracks.map((track, trackIndex) => {
                    const isActive = playing?.album === album.id && playing.track === trackIndex;
                    return (
                      <li key={track.name}>
                        <button
                          type="button"
                          onClick={() => togglePlay(album.id, trackIndex)}
                          className="n-track-btn"
                          aria-pressed={isActive}
                        >
                          <span className="n-track-btn__left">
                            <span className="n-track-btn__icon" aria-hidden="true">
                              {isActive ? <Pause size={14} /> : <Play size={14} />}
                            </span>
                            <span>{track.name}</span>
                            {isActive ? (
                              <span className="n-eq" aria-hidden="true">
                                {[0, 1, 2].map((bar) => (
                                  <span
                                    key={bar}
                                    className="eq-bar"
                                    style={{ animationDelay: `${bar * 0.18}s` }}
                                  />
                                ))}
                              </span>
                            ) : null}
                          </span>
                          <span>{track.duration}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p className="n-cut__demo">Demos generativos ilustrativos · Pronto los masters completos</p>
                <a className="n-ln" href={album.ritualHref}>
                  Entrar al ritual 3D ({album.subtitle})
                </a>
              </div>
              <figure className="n-pic n-cut__pic" style={{ "--rot": idx === 1 ? "2.5deg" : "-2deg" } as React.CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={album.cover}
                  width={album.coverWidth}
                  height={album.coverHeight}
                  alt={album.coverAlt}
                  data-gl
                  data-rot={idx === 1 ? 2.5 : -2}
                  loading="eager"
                  decoding="async"
                />
                <figcaption>{album.tab.toUpperCase()} · KVS V01</figcaption>
              </figure>
            </div>
          </article>
        ))}

        <p className="n-cuts__note">Base oscura · Acentos cálidos · Vibraciones frías.</p>
      </div>
    </section>
  );
}
