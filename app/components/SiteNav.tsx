"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { href: "#origen", label: "Origen" },
  { href: "#trilogia", label: "Trilogía" },
  { href: "#fogata-ritual", label: "Rituales 3D" },
  { href: "#rituales", label: "Fechas" },
  { href: "#prensa", label: "Prensa" },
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
      <nav className={`n-nav${open ? " is-menu-open" : ""}`} aria-label="Principal">
        <a className="n-nav__name" href="#inicio">
          Nolo Chaves <small>Pereira</small>
        </a>

        <div className="n-nav__links">
          {LINKS.map(({ href, label }) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </div>

        <button
          type="button"
          className="n-menu-btn"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="n-mobile-drawer"
        >
          {open ? "CERRAR" : "MENU"}
        </button>
      </nav>

      <a className="n-btn n-btn--sm n-cta" href="#fogata-ritual">
        La Fogata
      </a>

      {open ? (
        <div id="n-mobile-drawer" className="n-mobile-drawer" aria-label="Menú móvil">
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
