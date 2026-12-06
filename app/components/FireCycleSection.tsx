"use client";

import { Flame, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AlbumId, AlbumPlayer } from "../lib/album-player";
import RitualAltar from "./RitualAltar";

type Chapter = {
  id: AlbumId;
  chapterNum: number;
  anchor: string;
  roman: string;
  chapterTitle: string;
  subtitle: string;
  quote: string;
  loreNote: string;
  cover: string;
  coverWidth: number;
  coverHeight: number;
  coverAlt: string;
  atmosphereClass: string;
  tracks: { name: string; duration: string }[];
};

const CHAPTERS: Chapter[] = [
  {
    id: "fogata",
    chapterNum: 0,
    anchor: "acto-fogata",
    roman: "CAPÍTULO I DE III · RESCOLDO INICIAL",
    chapterTitle: "Fogata",
    subtitle: "El Refugio",
    quote: "“El regreso a la raíz. Un llamado al pulso de la tierra.”",
    loreNote:
      "Primer acto nocturno bajo pinos de cordillera: madera acústica, brasa húmeda y cantos al borde del fuego.",
    cover: "/assets/fogata_portada.png",
    coverWidth: 172,
    coverHeight: 172,
    coverAlt: "Portada del acto I: Fogata",
    atmosphereClass: "c-act--fogata",
    tracks: [
      { name: "01. Cenizas (Intro)", duration: "03:42" },
      { name: "02. Madera Seca", duration: "04:15" },
    ],
  },
  {
    id: "corcel",
    chapterNum: 1,
    anchor: "acto-corcel",
    roman: "CAPÍTULO II DE III · VIBRACIÓN FRÍA",
    chapterTitle: "Corcel",
    subtitle: "La Batalla",
    quote: "“Resistencia pura. Seguir en movimiento aun cuando el camino arde.”",
    loreNote:
      "El bosque se quiebra bajo acero y tormenta azul: pulso eléctrico frente a la adversidad de la ruta.",
    cover: "/assets/corcel_portada.png",
    coverWidth: 172,
    coverHeight: 173,
    coverAlt: "Portada del acto II: Corcel",
    atmosphereClass: "c-act--corcel",
    tracks: [
      { name: "01. Galope", duration: "03:10" },
      { name: "02. Azul Profundo", duration: "05:01" },
    ],
  },
  {
    id: "phoenix",
    chapterNum: 2,
    anchor: "acto-phoenix",
    roman: "CAPÍTULO III DE III · ORO INCANDESCENTE",
    chapterTitle: "Phoenix",
    subtitle: "Renacer",
    quote: "“Morir para volver a encender las alas. Oro líquido.”",
    loreNote:
      "Culminación del ciclo entre ceniza blanca y marfil cálido: la llama alza vuelo sobre la noche.",
    cover: "/assets/phoenix_portada.png",
    coverWidth: 172,
    coverHeight: 173,
    coverAlt: "Portada del acto III: Phoenix",
    atmosphereClass: "c-act--phoenix",
    tracks: [{ name: "01. Alas de Fuego", duration: "04:20" }],
  },
];

function BurnSeparator({ invert = false }: { invert?: boolean }) {
  return (
    <div className={`c-burn${invert ? " c-burn--flip" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 1440 54" preserveAspectRatio="none">
        <path
          className="c-burn__char"
          d="M0,26 C120,44 210,8 340,28 C465,48 560,12 690,26 C815,40 940,6 1085,30 C1210,48 1335,14 1440,24 L1440,54 L0,54 Z"
        />
        <path
          className="c-burn__ember"
          d="M0,30 C120,48 210,12 340,32 C465,50 560,16 690,30 C815,44 940,10 1085,34 C1210,50 1335,18 1440,28"
          fill="none"
          strokeWidth="2.5"
        />
      </svg>
    </div>
  );
}

export default function FireCycleSection() {
  const playerRef = useRef<AlbumPlayer | null>(null);
  const [playing, setPlaying] = useState<{ album: AlbumId; track: number } | null>(null);

  useEffect(() => {
    return () => {
      playerRef.current?.dispose();
      playerRef.current = null;
    };
  }, []);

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
    <section className="c-cycle" id="ciclo" aria-labelledby="ciclo-t">
      <div className="c-wrap c-cycle__intro">
        <p className="c-rubric">EL CICLO DEL FUEGO · TRES ACTOS ILUSTRADOS</p>
        <h2 id="ciclo-t" className="c-h2">
          La Trilogía del Códice
        </h2>
        <p className="c-lead">
          Cada obra une sus demos generativos con un santuario tridimensional vivo. Recorre los folios de noche, tormenta eléctrica y ceniza dorada, o abre cada altar a pantalla completa.
        </p>
      </div>

      {CHAPTERS.map((ch, index) => (
        <div
          key={ch.id}
          id={ch.anchor}
          data-chapter={ch.chapterNum}
          data-paper="0"
          className={`c-act ${ch.atmosphereClass}${index % 2 === 1 ? " is-flipped" : ""}`}
        >
          <div className="c-wrap c-spread">
            <div className="c-folio">
              <div className="c-folio__head">
                <p className="c-rubric">{ch.roman}</p>
                <div className="c-folio__titles">
                  <h3>{ch.chapterTitle}</h3>
                  <span>{ch.subtitle}</span>
                </div>
              </div>

              <div className="c-folio__media">
                <figure className="c-engraving">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ch.cover}
                    width={ch.coverWidth}
                    height={ch.coverHeight}
                    alt={ch.coverAlt}
                    loading="eager"
                    decoding="async"
                  />
                  <figcaption>GRABADO ORIGINAL · ACTO {index + 1}</figcaption>
                </figure>
                <div className="c-folio__prose">
                  <p className="c-hand-quote">{ch.quote}</p>
                  <p className="c-lore">{ch.loreNote}</p>
                </div>
              </div>

              <ul className="c-tracks" aria-label={`Pistas de ${ch.chapterTitle}`}>
                {ch.tracks.map((track, tIdx) => {
                  const isActive = playing?.album === ch.id && playing.track === tIdx;
                  return (
                    <li key={track.name}>
                      <button
                        type="button"
                        onClick={() => togglePlay(ch.id, tIdx)}
                        className="c-track"
                        aria-pressed={isActive}
                      >
                        <span className="c-track__left">
                          <span className="c-track__icon" aria-hidden="true">
                            {isActive ? <Pause size={14} /> : <Play size={14} />}
                          </span>
                          <span>{track.name}</span>
                          {isActive ? (
                            <span className="c-track__spark" aria-hidden="true">
                              <Flame size={13} />
                            </span>
                          ) : null}
                        </span>
                        <span className="c-track__dur">{track.duration}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="c-demo-note">Demos generativos ilustrativos · Sintetizados en tiempo real (Web Audio)</p>
            </div>

            <div className="c-folio-altar">
              <RitualAltar variant={ch.id} />
            </div>
          </div>

          {index < CHAPTERS.length - 1 ? <BurnSeparator invert={index % 2 === 1} /> : null}
        </div>
      ))}
    </section>
  );
}
