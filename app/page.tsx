/* eslint-disable @next/next/no-img-element */
import ForestSection from "./components/ForestSection";
import { NoloMotor } from "./components/NoloMotor";
import RitualSection from "./components/RitualSection";
import SiteNav from "./components/SiteNav";
import TrilogyCuts from "./components/TrilogyCuts";

const TAPE_A = ["FOGATA", "CORCEL", "VULPES", "CÓNDOR", "PHOENIX"];
const TAPE_B = ["EL VIAJERO", "PEREIRA", "MADERA Y ELECTRICIDAD"];

function Tape({ words, dir, hollow = false }: { words: string[]; dir: 1 | -1; hollow?: boolean }) {
  return (
    <div className={`n-tape__row${hollow ? " n-tape__row--hollow" : ""}`} data-tape={dir}>
      <div className="n-tape__run">
        {[0, 1, 2].map((k) => (
          <span key={k}>
            {words.map((t) => (
              <i key={t}>{t}</i>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

const PROXIMOS = [
  {
    fecha: "15 NOV · Festival Andantes",
    lugar: "Pereira, Risaralda",
    estado: "Información e ingresos",
    href: "mailto:nolomeetings@gmail.com?subject=Festival%20Andantes%20-%20Nolo%20Chaves",
  },
  {
    fecha: "21 DIC · Solsticio Fest",
    lugar: "Manizales, Caldas",
    estado: "Localidades agotadas",
    href: null,
  },
];

const TRAYECTORIA = [
  { name: "Festival Andantes", role: "Organizador y Artista", place: "Pereira" },
  { name: "Solsticio Rock", role: "Invitado Especial", place: "Manizales" },
  { name: "Halloween Party Tour", role: "Gira Nacional", place: "Armenia · Bogotá · Pereira" },
  { name: "Emergentes Elementales", role: "Selección Oficial", place: "Cámara de Comercio Pereira" },
];

export default function Home() {
  return (
    <>
      <a className="n-skip" href="#contenido">
        Saltar al contenido
      </a>
      <div className="n-gl" aria-hidden="true" />

      <div className="n-curtain" aria-hidden="true">
        <b>Nolo Chaves</b>
        <span>EL CICLO DEL FUEGO · KVS V01 · PEREIRA</span>
      </div>

      <SiteNav />

      <header className="n-hero" id="inicio" data-field>
        <div className="n-hero__body n-wrap">
          <p className="n-kick">FOLK ROCK ALTERNATIVO · PEREIRA, CORDILLERA CENTRAL</p>
          <h1 className="n-mega" aria-label="Grito de madera y fuego.">
            <span className="n-hit" aria-hidden="true">GRITO DE</span>
            <span className="n-hit" aria-hidden="true">MADERA Y</span>
            <span className="n-hit" aria-hidden="true">FUEGO.</span>
          </h1>
          <figure className="n-pic n-hero__pic" style={{ "--rot": "2.5deg" } as React.CSSProperties}>
            <img
              src="/assets/vulpes_portada.webp"
              width={640}
              height={640}
              alt="Vulpes (Aguará Guazú) — Ilustración tótem del sistema visual de Nolo Chaves"
              data-gl
              data-rot={2.5}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
            <figcaption>VULPES (AGUARÁ GUAZÚ) · KVS V01</figcaption>
          </figure>
          <p className="n-hero__sub">
            Desde 2017 en las montañas de Pereira: canciones forjadas entre fogata, madera acústica y electricidad cruda.
          </p>
          <ul className="n-stick">
            <li>FOGATA · CORCEL · PHOENIX</li>
            <li>RAÍZ Y ELECTRICIDAD</li>
            <li>EL REBELDE MÁGICO</li>
          </ul>
          <div className="n-hero__go">
            <a className="n-btn" href="#trilogia">
              Escuchar el ciclo
            </a>
            <a className="n-ln" href="#fogata-ritual">
              Entrar al ritual en 3D
            </a>
          </div>
        </div>
        <div className="n-vu" data-bars aria-hidden="true" />
      </header>

      <div className="n-tape" aria-hidden="true">
        <Tape words={TAPE_A} dir={-1} />
        <Tape words={TAPE_B} dir={1} hollow />
      </div>

      <main id="contenido">
        {/* Origen: El Viajero */}
        <section className="n-sec" id="origen" aria-labelledby="origen-t">
          <div className="n-wrap n-origin__grid">
            <div className="n-origin__main" data-hit>
              <p className="n-eyebrow">01 / Origen · El Viajero</p>
              <h2 id="origen-t" className="n-h2" data-text="El Rebelde Mágico.">
                El Rebelde Mágico.
              </h2>
              <p className="n-say">
                Un arquetipo forjado en los Andes colombianos. Nolo Chaves no es solo música: es la decisión de desarmar el dolor y volverlo madera que arde en vivo.
              </p>
              <p className="n-say">
                Desde su debut en 2017 en la escena de Pereira, su Folk Alternativo con pulso Grunge reúne percusión ancestral, guitarras acústicas y distorsión visceral.
              </p>
              <blockquote className="n-hand-quote">
                &ldquo;Si arde, es porque estás vivo.&rdquo;
              </blockquote>
              <dl className="n-ficha">
                <div><dt>Origen</dt><dd>Pereira, Colombia · 2017</dd></div>
                <div><dt>Sonido</dt><dd>Folk Rock Alternativo · Grunge</dd></div>
                <div><dt>Trilogía</dt><dd>Fogata · Corcel · Phoenix</dd></div>
                <div><dt>Tótem KVS</dt><dd>Vulpes · Cóndor · Corcel · Phoenix</dd></div>
                <div><dt>Paleta V01</dt><dd>Carbón #090A07 · Fuego #EF640E · Marfil #F3E1C2</dd></div>
                <div><dt>Colectivo</dt><dd>Casa de Releven</dd></div>
              </dl>
            </div>

            <figure className="n-pic n-origin__pic" style={{ "--rot": "-2.5deg" } as React.CSSProperties}>
              <img
                src="/assets/lore_traveler_640.webp"
                width={640}
                height={640}
                alt="El Viajero caminando por la montaña con guitarra al hombro"
                data-gl
                data-rot={-2.5}
                loading="lazy"
                decoding="async"
              />
              <figcaption>EL VIAJERO · ARCHIVO ORIGEN</figcaption>
            </figure>
          </div>
        </section>

        {/* Trilogia a cortes duros con reproduccion de audio */}
        <TrilogyCuts />

        {/* Los tres rituales interactivos en 3D */}
        <ForestSection />
        <RitualSection variant="corcel" />
        <RitualSection variant="phoenix" />

        <div className="n-slash" aria-hidden="true">
          <div className="n-slash__blade">
            <div className="n-slash__txt">
              <i>SI ARDE ES PORQUE ESTÁS VIVO</i><i>EL CICLO DEL FUEGO</i><i>NOLO CHAVES</i>
              <i>SI ARDE ES PORQUE ESTÁS VIVO</i><i>EL CICLO DEL FUEGO</i><i>NOLO CHAVES</i>
            </div>
          </div>
        </div>

        {/* Rituales: fechas y trayectoria */}
        <section className="n-sec n-sec--forest" id="rituales" aria-labelledby="rituales-t">
          <div className="n-wrap">
            <div className="n-head" data-hit>
              <p className="n-eyebrow">02 / Bitácora en vivo</p>
              <h2 id="rituales-t" className="n-h2" data-text="Rituales y camino.">
                Rituales y camino.
              </h2>
              <p className="n-say">
                Escenarios del Eje Cafetero y ruta nacional donde la fogata se traslada a tarima.
              </p>
            </div>

            <div className="n-rows-group" data-hit>
              <div>
                <h3 className="n-rows-sub">Próximos encuentros</h3>
                <ul className="n-rows">
                  {PROXIMOS.map((item) => (
                    <li key={item.fecha} className="n-row" tabIndex={0}>
                      <span className="n-row__n">{item.fecha}</span>
                      <span className="n-row__k">{item.lugar}</span>
                      <span className="n-row__s">
                        {item.href ? (
                          <a className="n-ln" href={item.href}>
                            {item.estado}
                          </a>
                        ) : (
                          item.estado
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="n-rows-sub">Trayectoria destacada</h3>
                <ul className="n-rows">
                  {TRAYECTORIA.map((item) => (
                    <li key={item.name} className="n-row" tabIndex={0}>
                      <span className="n-row__n">{item.name}</span>
                      <span className="n-row__k">{item.role}</span>
                      <span className="n-row__s">{item.place}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Prensa y Bestiario */}
        <section className="n-sec n-sec--ivory" id="prensa" aria-labelledby="prensa-t">
          <div className="n-wrap n-press-grid">
            <div className="n-press-copy" data-hit>
              <p className="n-eyebrow">03 / Zona de Medios</p>
              <h2 id="prensa-t" className="n-h2" data-text="Prensa y bestiario.">
                Prensa y bestiario.
              </h2>
              <p className="n-say">
                Descarga el Press Kit oficial, portadas en alta resolución, rider técnico y comunicados sobre &ldquo;El Rebelde Mágico&rdquo;.
              </p>
              <div className="n-press-actions">
                <a
                  className="n-btn"
                  href="mailto:nolomeetings@gmail.com?subject=Press%20Kit%20NOLO%20CHAVES"
                >
                  Solicitar Press Kit
                </a>
                <a
                  className="n-btn n-btn--ink"
                  href="mailto:nolomeetings@gmail.com?subject=Entrevista%20NOLO%20CHAVES"
                >
                  Solicitar Entrevista
                </a>
              </div>
            </div>

            <div className="n-wall__pics">
              <figure className="n-pic" style={{ "--rot": "-3deg" } as React.CSSProperties}>
                <img
                  src="/assets/nota_prensa.png"
                  width={150}
                  height={183}
                  alt="Nota de prensa: Sonidos emergentes, así es lo nuevo de Nolo Chaves"
                  data-gl
                  data-rot={-3}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>PRENSA · EMERGENTES</figcaption>
              </figure>
              <figure className="n-pic" style={{ "--rot": "3deg" } as React.CSSProperties}>
                <img
                  src="/assets/vulpes_portada.webp"
                  width={640}
                  height={640}
                  alt="Arte Vulpes (Aguará Guazú)"
                  data-gl
                  data-rot={3}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>VULPES · TÓTEM</figcaption>
              </figure>
              <figure className="n-pic" style={{ "--rot": "-2deg" } as React.CSSProperties}>
                <img
                  src="/assets/fogata_portada.png"
                  width={172}
                  height={172}
                  alt="Portada Fogata"
                  data-gl
                  data-rot={-2}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>FOGATA · ACTO I</figcaption>
              </figure>
              <figure className="n-pic" style={{ "--rot": "2deg" } as React.CSSProperties}>
                <img
                  src="/assets/phoenix_portada.png"
                  width={172}
                  height={173}
                  alt="Portada Phoenix"
                  data-gl
                  data-rot={2}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>PHOENIX · ACTO III</figcaption>
              </figure>
            </div>
          </div>
        </section>
      </main>

      <footer className="n-foot">
        <div className="n-wrap n-foot__call" data-hit>
          <h2 className="n-h2 n-h2--xl" data-text="¿Listo para encender la hoguera?">
            ¿Listo para encender la hoguera?
          </h2>
          <div className="n-foot__actions">
            <a className="n-btn n-btn--ink" href="mailto:nolomeetings@gmail.com">
              Escribir a Nolo
            </a>
            <a
              className="n-foot__badge-link"
              href="https://www.instagram.com/soynolosoy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram @soynolosoy
            </a>
          </div>
        </div>

        <div className="n-wrap n-foot__cols">
          <div>
            <h2>Territorio</h2>
            <p><span className="n-foot__tag">Pereira, Risaralda, Colombia</span></p>
            <p><span className="n-foot__tag">Folk Rock Alternativo</span></p>
          </div>
          <div>
            <h2>Contacto</h2>
            <p>
              <a className="n-foot__badge-link" href="mailto:nolomeetings@gmail.com">
                nolomeetings@gmail.com
              </a>
            </p>
            <p>
              <a className="n-foot__badge-link" href="tel:+573160511821">
                (+57) 316 051 1821
              </a>
            </p>
          </div>
          <div>
            <h2>Rituales 3D</h2>
            <p><a className="n-foot__badge-link" href="#fogata-ritual">I. Fogata · El Refugio</a></p>
            <p><a className="n-foot__badge-link" href="#corcel-ritual">II. Corcel · La Batalla</a></p>
            <p><a className="n-foot__badge-link" href="#phoenix-ritual">III. Phoenix · Renacer</a></p>
          </div>
        </div>

        <p className="n-foot__name" aria-hidden="true">
          <span data-name="Nolo" />
        </p>

        <div className="n-wrap n-foot__end">
          <span>© 2026 Nolo Chaves · KVS V01</span>
          <a className="n-ln" href="https://releven.cc" target="_blank" rel="noopener noreferrer">
            Casa de Releven
          </a>
        </div>
      </footer>

      <NoloMotor />
    </>
  );
}
