/* eslint-disable @next/next/no-img-element */
import BestiaryInspectorTrigger from "./components/BestiaryInspectorTrigger";
import CodiceMotor from "./components/CodiceMotor";
import FireCycleSection from "./components/FireCycleSection";
import SiteNav from "./components/SiteNav";

const PROXIMOS = [
  {
    fecha: "SEPTIEMBRE 2026",
    lugar: "Teatro Santiago Londoño · Pereira",
    estado: "Confirmado · El Ciclo del Fuego",
    href: "#fogata-ritual",
  },
  {
    fecha: "OCTUBRE 2026",
    lugar: "Armenia & Manizales · Eje Cafetero",
    estado: "Próximamente",
    href: null,
  },
  {
    fecha: "DICIEMBRE 2026",
    lugar: "La Fogata en Vivo · Formato Íntimo",
    estado: "En preparación",
    href: "#acto-fogata",
  },
];

const TRAYECTORIA = [
  {
    name: "Eje Rock Festival",
    role: "Edición 2024",
    place: "Pereira · Risaralda",
  },
  {
    name: "Rock en el Aire",
    role: "Tarima Principal",
    place: "Eje Cafetero",
  },
  {
    name: "Ciclo Acústico Cordillera",
    role: "Gira íntima",
    place: "Manizales & Armenia",
  },
];

export default function Home() {
  return (
    <>
      <a className="c-skip" href="#contenido">
        Saltar al contenido
      </a>

      <CodiceMotor />
      <SiteNav />

      <main id="contenido">
        {/* Portada Escena Ritual Viva */}
        <header className="c-hero" id="inicio" data-chapter="0" data-paper="0">
          <div className="c-hero__stage" aria-hidden="true">
            <img
              src="/assets/sound_factory_1440.webp"
              width={1070}
              height={803}
              alt=""
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
            <div className="c-hero__vignette" />
          </div>

          <div className="c-wrap">
            <div className="c-hero__content">
              <h1 className="sr-only">Nolo Chaves — Folk Rock Alternativo desde Pereira</h1>
              <img
                className="c-hero__logo"
                src="/assets/nolo_imagotipo_640.webp"
                width={334}
                height={388}
                alt="Imagotipo Nolo Chaves"
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
              <p className="c-rubric">
                FOLK ROCK ALTERNATIVO · PEREIRA, CORDILLERA CENTRAL
              </p>
              <p className="c-hero__verse">
                &ldquo;Si arde, es porque estás vivo.&rdquo;
              </p>
              <p className="c-lead">
                Desde 2017 en las montañas de Risaralda: canciones forjadas entre madera acústica, brasa húmeda y electricidad cruda en tres actos rituales.
              </p>
              <div className="c-hero__actions">
                <a className="c-btn c-btn--ember" href="#origen">
                  Adentrarse en el Códice
                </a>
                <a className="c-btn c-btn--ghost" href="#ciclo">
                  Escuchar la Trilogía
                </a>
                <a className="c-btn c-btn--ghost" href="#bestiario">
                  Ver Bestiario
                </a>
              </div>
            </div>
          </div>
        </header>

        {/* Folio I: El Viajero */}
        <section className="c-origin" id="origen" data-chapter="0" data-paper="0" aria-labelledby="origen-t">
          <div className="c-wrap c-origin__grid">
            <figure className="c-origin__plate">
              <img
                src="/assets/lore_traveler_640.webp"
                width={640}
                height={640}
                alt="Ilustración del Viajero: guitarra a la espalda y cordillera entre grietas doradas"
                loading="eager"
                decoding="async"
              />
              <figcaption>
                <span>FOLIO I · EL VIAJERO</span>
                <span>1900 M.S.N.M.</span>
              </figcaption>
            </figure>

            <div className="c-origin__prose">
              <p className="c-rubric">01 / CRÓNICA DE ORIGEN · EL REBELDE MÁGICO</p>
              <h2 id="origen-t" className="c-h2">
                De la cordillera al fuego.
              </h2>
              <p className="c-hand-quote">
                &ldquo;Toda cicatriz dorada recuerda el camino antes de que la bruma cerrara el paso.&rdquo;
              </p>
              <p className="c-lead">
                Lo que comenzó como un diario acústico en las veredas y cafés nocturnos de Pereira maduró en un universo donde cada canción habita un umbral físico distinto: refugio de madera, galope eléctrico y renacimiento en cenizas.
              </p>
              <dl className="c-ledger">
                <div>
                  <dt>Territorio</dt>
                  <dd>Pereira · Cordillera Central</dd>
                </div>
                <div>
                  <dt>Trayectoria</dt>
                  <dd>2017 — Presente</dd>
                </div>
                <div>
                  <dt>Instrumentación</dt>
                  <dd>Madera acústica &amp; Electricidad</dd>
                </div>
                <div>
                  <dt>Universo Visual</dt>
                  <dd>Códice de Brasa · Trilogía del Fuego</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* El Ciclo del Fuego: 3 Actos en Doble Pliego con Altar 3D */}
        <FireCycleSection />

        {/* Borde irregular de papel quemado hacia piedra ceniza */}
        <div className="c-parchment-edge" aria-hidden="true">
          <svg viewBox="0 0 1440 60" preserveAspectRatio="none">
            <path
              fill="#5C2A0C"
              d="M0,18 L90,34 L175,14 L270,38 L360,16 L470,42 L580,18 L690,36 L810,12 L920,40 L1035,16 L1150,38 L1260,14 L1355,34 L1440,20 L1440,60 L0,60 Z"
            />
            <path
              fill="#ECEEF2"
              d="M0,30 L85,44 L175,24 L270,48 L360,26 L470,50 L580,28 L690,46 L810,22 L920,48 L1035,28 L1150,48 L1260,24 L1355,44 L1440,30 L1440,60 L0,60 Z"
            />
          </svg>
        </div>

        {/* Bestiario y Prensa sobre Piedra Ceniza (#ECEEF2) */}
        <section className="c-bestiary" id="bestiario" data-chapter="3" data-paper="1" aria-labelledby="bestiario-t">
          <div id="prensa" className="c-wrap c-bestiary__grid">
            <aside className="c-totem" aria-label="Lámina central Vulpes del Bestiario">
              <img
                src="/assets/vulpes_portada.webp"
                width={640}
                height={640}
                alt="Arte principal Vulpes (Aguará Guazú) envuelto en llamas sobre fondo verde bosque"
                loading="eager"
                decoding="async"
              />
              <div className="c-totem__meta">
                <p className="c-rubric">TÓTEM CENTRAL · EL GUARDIÁN</p>
                <h3>Vulpes (Aguará Guazú)</h3>
                <p>
                  Custodio del tránsito entre el refugio nocturno y el fuego abierto. Pieza matriz de identidad y lenguaje místico de Nolo Chaves.
                </p>
                <BestiaryInspectorTrigger />
              </div>
            </aside>

            <div className="c-press-col">
              <p className="c-rubric">02 / EL BESTIARIO Y ZONA DE MEDIOS</p>
              <h2 id="bestiario-t" className="c-h2">
                Láminas, Tótem y Prensa.
              </h2>
              <p className="c-lead">
                Pliegos ilustrados, portadas en alta resolución, reseñas publicadas y material técnico para programación cultural, festivales y medios.
              </p>

              <div className="c-press-plates">
                <figure className="c-press-plate">
                  <img
                    src="/assets/nota_prensa.png"
                    width={150}
                    height={183}
                    alt="Nota de prensa: Sonidos emergentes, así es lo nuevo de Nolo Chaves"
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption>Nota · Sonidos Emergentes</figcaption>
                </figure>
                <figure className="c-press-plate">
                  <img
                    src="/assets/fogata_portada.png"
                    width={172}
                    height={172}
                    alt="Grabado Acto I: Fogata"
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption>Lámina I · El Refugio</figcaption>
                </figure>
                <figure className="c-press-plate">
                  <img
                    src="/assets/corcel_portada.png"
                    width={172}
                    height={173}
                    alt="Grabado Acto II: Corcel"
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption>Lámina II · La Batalla</figcaption>
                </figure>
                <figure className="c-press-plate">
                  <img
                    src="/assets/phoenix_portada.png"
                    width={172}
                    height={173}
                    alt="Grabado Acto III: Phoenix"
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption>Lámina III · Renacer</figcaption>
                </figure>
              </div>

              <div className="c-press-actions">
                <a
                  className="c-btn c-btn--ember"
                  href="mailto:nolomeetings@gmail.com?subject=Press%20Kit%20NOLO%20CHAVES"
                >
                  Solicitar Press Kit
                </a>
                <a
                  className="c-btn c-btn--ink"
                  href="mailto:nolomeetings@gmail.com?subject=Entrevista%20NOLO%20CHAVES"
                >
                  Solicitar Entrevista
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Cuaderno de Ruta: Fechas y Trayectoria */}
        <section className="c-route" id="rituales" data-chapter="0" data-paper="0" aria-labelledby="rituales-t">
          <div className="c-wrap">
            <div className="c-route__head">
              <p className="c-rubric">03 / CUADERNO DE RUTA · ESCENARIOS</p>
              <h2 id="rituales-t" className="c-h2">
                Fechas y Bitácora en Vivo.
              </h2>
              <p className="c-lead">
                Encuentros escénicos donde la madera acústica y las secuencias de la trilogía bajan de la montaña a tarima.
              </p>
            </div>

            <div className="c-route__cols">
              <div>
                <h3 className="c-route__label">Próximos encuentros</h3>
                <ul className="c-route__list">
                  {PROXIMOS.map((item) => (
                    <li key={item.fecha}>
                      <span className="c-route__title">{item.fecha}</span>
                      <span className="c-route__place">{item.lugar}</span>
                      <span className="c-route__status">
                        {item.href ? <a href={item.href}>{item.estado}</a> : item.estado}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="c-route__label">Hitos en escenario</h3>
                <ul className="c-route__list">
                  {TRAYECTORIA.map((item) => (
                    <li key={item.name}>
                      <span className="c-route__title">{item.name}</span>
                      <span className="c-route__place">{item.place}</span>
                      <span className="c-route__status">{item.role}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="c-footer">
        <div className="c-wrap">
          <div className="c-footer__top">
            <img
              className="c-footer__seal"
              src="/assets/nolo_imagotipo_640.webp"
              width={334}
              height={388}
              alt="Sello Nolo Chaves"
              loading="lazy"
              decoding="async"
            />
            <div className="c-footer__cols">
              <div>
                <h3>Escucha oficial</h3>
                <a href="https://open.spotify.com/artist/6hX08X6i2vY5Z10rK5pL3e" target="_blank" rel="noreferrer">
                  Spotify · Nolo Chaves
                </a>
                <a href="https://www.youtube.com/channel/UCxP_e_J_J19-T_R-P10" target="_blank" rel="noreferrer">
                  YouTube Oficial
                </a>
                <a href="#ciclo">Trilogía del Fuego</a>
              </div>
              <div>
                <h3>Booking &amp; Prensa</h3>
                <a href="mailto:nolomeetings@gmail.com">nolomeetings@gmail.com</a>
                <a href="https://instagram.com/nolochaves" target="_blank" rel="noreferrer">
                  Instagram @nolochaves
                </a>
                <a href="#bestiario">Press Kit Oficial</a>
              </div>
              <div>
                <h3>Rituales 3D</h3>
                <a href="#fogata-ritual">Ritual I · Fogata</a>
                <a href="#corcel-ritual">Ritual II · Corcel</a>
                <a href="#phoenix-ritual">Ritual III · Phoenix</a>
              </div>
            </div>
          </div>

          <div className="c-footer__base">
            <span>NOLO CHAVES · PEREIRA, CORDILLERA CENTRAL · 2026</span>
            <div className="c-footer__guarantor">
              <a
                href="https://releven.cc"
                target="_blank"
                rel="noreferrer"
                className="c-footer__badge"
                aria-label="Sello garante Releven Colectivo Sonoro"
              >
                <svg
                  viewBox="0 0 190 42"
                  width="126"
                  height="28"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <rect
                    x="1.5"
                    y="1.5"
                    width="187"
                    height="39"
                    rx="19.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="4.5"
                    y="4.5"
                    width="181"
                    height="33"
                    rx="16.5"
                    stroke="currentColor"
                    strokeWidth="0.75"
                    opacity="0.55"
                  />
                  <text
                    x="95"
                    y="19"
                    textAnchor="middle"
                    fill="currentColor"
                    fontSize="11"
                    fontWeight="700"
                    letterSpacing="3.4"
                    fontFamily="var(--font-cinzel), serif"
                  >
                    RELEVEN
                  </text>
                  <text
                    x="95"
                    y="31"
                    textAnchor="middle"
                    fill="currentColor"
                    fontSize="6.2"
                    letterSpacing="2.2"
                    opacity="0.78"
                    fontFamily="var(--font-special-elite), monospace"
                  >
                    COLECTIVO SONORO
                  </text>
                </svg>
              </a>
              <span className="c-footer__sep" aria-hidden="true">
                /
              </span>
              <a
                href="https://urit.services"
                target="_blank"
                rel="noreferrer"
                className="c-footer__urit"
              >
                Infraestructura URiT
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
