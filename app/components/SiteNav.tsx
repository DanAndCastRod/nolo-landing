"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { href: "#origen", label: "El Viajero" },
  { href: "#acto-fogata", label: "I · Fogata" },
  { href: "#acto-corcel", label: "II · Corcel" },
  { href: "#acto-phoenix", label: "III · Phoenix" },
  { href: "#bestiario", label: "Bestiario" },
  { href: "#rituales", label: "Ruta" },
];

export default function SiteNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <nav className="c-nav" aria-label="Navegación del Códice">
        <a className="c-nav__brand" href="#inicio" aria-label="Nolo Chaves, volver al inicio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/nolo_imagotipo_640.webp"
            width={334}
            height={388}
            alt="Imagotipo Nolo Chaves"
            loading="eager"
          />
          <span>
            <strong>Nolo Chaves</strong>
            <small>Pereira · Cordillera Central</small>
          </span>
        </a>

        <div className="c-nav__links">
          {LINKS.map(({ href, label }) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </div>

        <div className="c-nav__right">
          <a className="c-nav__ritual" href="#fogata-ritual">
            La Fogata
          </a>
          <button
            type="button"
            className="c-nav__menu"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="c-mobile-drawer"
          >
            {open ? "Cerrar" : "Índice"}
          </button>
        </div>
      </nav>

      {open ? (
        <div id="c-mobile-drawer" className="c-drawer" aria-label="Índice móvil">
          {LINKS.map(({ href, label }) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </div>
      ) : null}
    </>
  );
}
