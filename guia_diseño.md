# Guia de Diseno Visual - Nolo Chaves (Codice de Brasa KVS V01)

Especificacion tecnica oficial de color, tipografia, espaciado, altares WebGL/Three.js e identidad institucional para el ecosistema digital de Nolo Chaves.

---

## 1. Paleta Cromatica Oficial

Regla estricta de ecosistema: las superficies claras del Bestiario y Zona de Prensa utilizan **Piedra Ceniza** (`#ECEEF2`) o tonos minerales neutros (`#F1F3F6` / `#E2E8F0`). Quedan prohibidos los fondos crema calido o tonos pergamino amarillentos.

| Token CSS | Nombre Oficial | Hexadecimal | Aplicacion Principal |
| :--- | :--- | :--- | :--- |
| `--n-bg` | Carbon Nocturno | `#090A07` | Lienzo base de la web, barra superior fija y tinta principal sobre claro. |
| `--n-surface` | Verde Bosque / Sombra | `#1D221B` | Fondos de seccion organica, pliegos del Acto I y contenedores oscuros. |
| `--n-oxide` | Naranja Brasa / Oxido | `#CB5914` | Acento primario terroso, bordes de laminas y acento editorial Releven. |
| `--n-fire` | Fuego Vivo | `#EF640E` | Estados activos, botones primarios (`c-btn--ember`), particulas y llamadas de accion. |
| `--n-earth` | Tierra Profunda | `#5C2A0C` | Bordes de transicion de papel quemado y encuadre del totem Vulpes. |
| `--n-ivory` | Piedra Ceniza | `#ECEEF2` | Tipografia principal sobre oscuro y superficie clara de Bestiario y Prensa. |
| `--n-olive` | Oliva Cordillera | `#393B2D` | Contornos sutiles de tarima y elementos secundarios de bosque. |
| `--n-badge` | Rubrica Roja | `#8B320A` | Rubricas capitulares sobre Piedra Ceniza. |
| `--n-cold` | Frio Corcel / Cobalto | `#22B8CF` | Acento atmosferico del Acto II (`Corcel`) y relampagos lunares. |
| `--n-night` | Noche de Llanura | `#0D1624` | Fondo atmosferico del capitulo `Corcel`. |
| `--n-phoenix` | Oro Phoenix | `#F59E0B` | Acento del Acto III (`Phoenix`) y luminiscencia de alas. |
| `--n-muted` | Pizarra Neutra | `#94A3B8` | Metadatos, notas de pie y telemetria atenuada sobre fondo oscuro. |

---

## 2. Sistema Tipografico

| Variable CSS | Familia | Peso / Uso |
| :--- | :--- | :--- |
| `--n-display` | `Permanent Marker` | Titulares de gran impacto expresivo, trazos gestuales y sellos del Codice. |
| `--n-ceremonial` | `Cinzel` | Titulos capitulares (`c-h2`), encabezados ceremoniales de Bestiario y subtitulos rituales. |
| `--n-mono` | `Special Elite` | Rubricas tecnicas, listas de pistas, botones de altares 3D, metadatos y sellos de fecha. |
| `--n-sans` | `Archivo` | Cuerpos de lectura (`c-lead`), notas de lore y parrafos descriptivos en web y prensa. |

---

## 3. Reglas de Interfaz, Altares 3D y Movil

1. **Cero Emojis:** Prohibido el uso de iconos emoji en UI, controles 3D, documentacion o mensajes. Emplear exclusivamente iconos vectoriales `lucide-react` y SVG limpios.
2. **Compactacion Movil (`@media (max-width: 640px)`):** Los controles superpuestos `.c-altar__*` reducen padding, gap y tipografia para liberar area visible del lienzo 3D en viewports `390x844`.
3. **Iluminacion del Visor 360 (`BestiaryInspectorModal`):** Toda criatura se ilumina con esquema de 4 fuentes (`HemisphereLight`, `keyLight`, `rimLight` y `fillLight` frontal en `(0.4, 1.6, 4.4)` con intensidad `1.25`) sincronizado con los moods `Brasa`, `Luna` y `Ceniza`.
4. **Badge Garante Releven y Credito URiT:** El pie de pagina exhibe el sello vectorial monocromo `RELEVEN · COLECTIVO SONORO` enlazado a `https://releven.cc` y el credito discreto `Infraestructura URiT` hacia `https://urit.services`.
