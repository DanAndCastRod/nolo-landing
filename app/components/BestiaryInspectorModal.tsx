"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Pause, Play, RotateCcw, Sun, X } from "lucide-react";

export type BestiaryCreatureId = "vulpes" | "ciervo" | "buho" | "corcel" | "phoenix";
type LightMood = "brasa" | "luna" | "ceniza";

export const BESTIARY_CREATURES: Record<
  BestiaryCreatureId,
  {
    id: BestiaryCreatureId;
    name: string;
    role: string;
    act: string;
    lore: string;
    modelKey: BestiaryCreatureId;
    targetSize: number;
    camPos: [number, number, number];
  }
> = {
  vulpes: {
    id: "vulpes",
    name: "Vulpes (Aguará Guazú)",
    role: "TÓTEM CENTRAL · EL GUARDIÁN",
    act: "Acto I · Fogata",
    lore: "Custodio del tránsito entre el refugio nocturno y el fuego abierto. Observa el claro con el oído alerta al crepitar de las brasas.",
    modelKey: "vulpes",
    targetSize: 2.35,
    camPos: [2.4, 1.35, 3.1],
  },
  ciervo: {
    id: "ciervo",
    name: "Ciervo de Cordillera",
    role: "CENTINELA DEL BOSQUE",
    act: "Acto I · Fogata",
    lore: "Recorre la linde de los pinos a 1900 m.s.n.m. y detiene su paso en vigilia cuando el humo se alza sobre la montaña.",
    modelKey: "ciervo",
    targetSize: 2.85,
    camPos: [3.2, 1.55, 3.2],
  },
  buho: {
    id: "buho",
    name: "Búho Centinela",
    role: "VIGÍA DE RAMA ALTA",
    act: "Acto I · Fogata",
    lore: "Anclado en la rama curva del pino antiguo, marca el pulso silencioso de la noche antes de que estalle la tormenta.",
    modelKey: "buho",
    targetSize: 2.1,
    camPos: [2.0, 1.15, 2.7],
  },
  corcel: {
    id: "corcel",
    name: "Corcel en Penumbra",
    role: "PULSO ELÉCTRICO · LA BATALLA",
    act: "Acto II · Corcel",
    lore: "Resistencia pura en galope continuo bajo luna llena y relámpagos cobalto: avanzar aún cuando el camino arde.",
    modelKey: "corcel",
    targetSize: 2.95,
    camPos: [3.3, 1.45, 3.3],
  },
  phoenix: {
    id: "phoenix",
    name: "Phoenix de Oro Líquido",
    role: "RENACIMIENTO · CENIZA Y FUEGO",
    act: "Acto III · Phoenix",
    lore: "Culminación del ciclo: alas abiertas en vuelo rasante sobre el páramo incandescente dejando una estela viva de brasas.",
    modelKey: "phoenix",
    targetSize: 2.72,
    camPos: [3.25, 1.45, 3.75],
  },
};

const LIGHT_MOODS: Record<
  LightMood,
  {
    label: string;
    bg: number;
    hemiSky: number;
    hemiGround: number;
    keyCol: number;
    rimCol: number;
    fillCol: number;
  }
> = {
  brasa: {
    label: "Brasa",
    bg: 0x0b0806,
    hemiSky: 0xffc68f,
    hemiGround: 0x3d1c0c,
    keyCol: 0xffa65c,
    rimCol: 0xef640e,
    fillCol: 0xff9e5e,
  },
  luna: {
    label: "Luna",
    bg: 0x060b16,
    hemiSky: 0xa8c6ff,
    hemiGround: 0x0c1428,
    keyCol: 0xd4e4ff,
    rimCol: 0x38bdf8,
    fillCol: 0x7dd3fc,
  },
  ceniza: {
    label: "Ceniza",
    bg: 0x0e1013,
    hemiSky: 0xeceef2,
    hemiGround: 0x1e242c,
    keyCol: 0xf1f3f6,
    rimCol: 0x94a3b8,
    fillCol: 0xe2e8f0,
  },
};

export default function BestiaryInspectorModal({
  initialCreature,
  onClose,
}: {
  initialCreature: BestiaryCreatureId;
  onClose: () => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const moodRef = useRef<LightMood>("brasa");
  const resetCamRef = useRef<(() => void) | null>(null);
  const applyMoodRef = useRef<((m: LightMood) => void) | null>(null);

  const [creatureId, setCreatureId] = useState<BestiaryCreatureId>(initialCreature);
  const [mood, setMood] = useState<LightMood>("brasa");
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(true);

  pausedRef.current = paused;
  moodRef.current = mood;

  const creature = BESTIARY_CREATURES[creatureId];

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("nolo:ritual-modal", { detail: { open: true } }));
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.dispatchEvent(new CustomEvent("nolo:ritual-modal", { detail: { open: false } }));
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  useEffect(() => {
    applyMoodRef.current?.(mood);
  }, [mood]);

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    setLoading(true);
    let disposed = false;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    const gl = renderer.getContext();
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const gpuStr = String(
      dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    );
    const isSoftwareGpu = /SwiftShader|llvmpipe|Software/i.test(gpuStr);
    renderer.setPixelRatio(
      isSoftwareGpu ? 0.72 : Math.min(window.devicePixelRatio, 1.5)
    );
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const mCfg = LIGHT_MOODS[moodRef.current];
    scene.background = new THREE.Color(mCfg.bg);

    const camera = new THREE.PerspectiveCamera(
      44,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      80
    );
    const spec = BESTIARY_CREATURES[creatureId];
    camera.position.set(...spec.camPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.95, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 8.0;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.75;
    const stopRotate = () => {
      controls.autoRotate = false;
    };
    controls.addEventListener("start", stopRotate);

    resetCamRef.current = () => {
      camera.position.set(...spec.camPos);
      controls.target.set(0, 0.95, 0);
      controls.autoRotate = true;
    };

    const hemi = new THREE.HemisphereLight(mCfg.hemiSky, mCfg.hemiGround, 1.45);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(mCfg.keyCol, 2.2);
    keyLight.position.set(4.5, 6.2, 5.2);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(mCfg.rimCol, 1.6);
    rimLight.position.set(-4.5, 3.2, -4.0);
    scene.add(rimLight);
    const fillLight = new THREE.DirectionalLight(mCfg.fillCol, 1.25);
    fillLight.position.set(0.4, 1.6, 4.4);
    scene.add(fillLight);

    applyMoodRef.current = (nextMood: LightMood) => {
      const cfg = LIGHT_MOODS[nextMood];
      scene.background = new THREE.Color(cfg.bg);
      hemi.color.setHex(cfg.hemiSky);
      hemi.groundColor.setHex(cfg.hemiGround);
      keyLight.color.setHex(cfg.keyCol);
      rimLight.color.setHex(cfg.rimCol);
      fillLight.color.setHex(cfg.fillCol);
    };

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(obj: T): T => {
      disposables.push(obj);
      return obj;
    };

    // Pedestal discreto de inspeccion 360
    const plinth = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.65, 1.82, 0.14, 48)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x141310,
          roughness: 0.85,
          metalness: 0.12,
        })
      )
    );
    plinth.position.y = -0.07;
    scene.add(plinth);

    const ring = new THREE.Mesh(
      track(new THREE.RingGeometry(1.66, 1.72, 48)),
      track(
        new THREE.MeshBasicMaterial({
          color: 0xef640e,
          transparent: true,
          opacity: 0.35,
          side: THREE.DoubleSide,
        })
      )
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    scene.add(ring);

    let mixer: THREE.AnimationMixer | null = null;
    const abortController = new AbortController();

    (async () => {
      try {
        const res = await fetch("/models/manifest.json", {
          signal: abortController.signal,
          cache: "no-store",
        });
        if (!res.ok) return;
        const manifest = (await res.json()) as Record<string, string | null>;
        const url = manifest?.[spec.modelKey];
        if (!url || disposed) return;

        const loader = new GLTFLoader();
        loader.load(
          url,
          (gltf) => {
            if (disposed) return;
            const root = gltf.scene;
            root.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.frustumCulled = false;
                if (child.geometry) track(child.geometry);
                const mats = Array.isArray(child.material)
                  ? child.material
                  : [child.material];
                mats.forEach((m) => {
                  if (!m) return;
                  track(m);
                  if (m instanceof THREE.MeshStandardMaterial) {
                    m.metalness = Math.min(m.metalness ?? 0.15, 0.18);
                    m.roughness = THREE.MathUtils.clamp(m.roughness ?? 0.58, 0.42, 0.82);
                    m.needsUpdate = true;
                  }
                });
              }
            });

            const box = new THREE.Box3().setFromObject(root);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);
            const maxDim = Math.max(size.x, size.y, size.z, 0.001);
            const scale = spec.targetSize / maxDim;
            root.scale.multiplyScalar(scale);

            const yLift = spec.id === "phoenix" ? 0.55 : 0;
            root.position.set(
              -center.x * scale,
              -box.min.y * scale + yLift,
              -center.z * scale
            );
            scene.add(root);

            if (gltf.animations && gltf.animations.length > 0) {
              mixer = new THREE.AnimationMixer(root);
              mixer.clipAction(gltf.animations[0]).play();
            }
            setLoading(false);
          },
          undefined,
          () => {
            if (!disposed) setLoading(false);
          }
        );
      } catch {
        if (!disposed) setLoading(false);
      }
    })();

    const clock = new THREE.Clock();
    let raf = 0;
    let softTimer = 0;
    const animate = () => {
      if (disposed) return;
      if (isSoftwareGpu) {
        softTimer = window.setTimeout(() => {
          if (!disposed) raf = requestAnimationFrame(animate);
        }, 38);
      } else {
        raf = requestAnimationFrame(animate);
      }
      const dt = Math.min(clock.getDelta(), 0.05);
      controls.update();
      if (mixer && !pausedRef.current) mixer.update(dt);
      renderer.render(scene, camera);
    };
    animate();

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      resetCamRef.current = null;
      applyMoodRef.current = null;
      abortController.abort();
      window.clearTimeout(softTimer);
      cancelAnimationFrame(raf);
      mixer?.stopAllAction();
      resizeObserver.disconnect();
      controls.removeEventListener("start", stopRotate);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [creatureId]);

  const modalMarkup = (
    <div
      className="c-inspector"
      role="dialog"
      aria-modal="true"
      aria-label={`Visor 360 del Bestiario: ${creature.name}`}
    >
      <div className="c-inspector__backdrop" onClick={onClose} />
      <div className="c-inspector__panel">
        <div className="c-inspector__head">
          <div>
            <p className="c-rubric">{creature.role} · {creature.act}</p>
            <h3 className="c-inspector__title">{creature.name}</h3>
          </div>
          <button
            type="button"
            className="c-btn c-btn--ghost"
            onClick={onClose}
          >
            <X size={15} />
            <span>Cerrar [ESC]</span>
          </button>
        </div>

        <div className="c-inspector__tabs" role="tablist" aria-label="Elegir criatura del Bestiario">
          {(Object.keys(BESTIARY_CREATURES) as BestiaryCreatureId[]).map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={creatureId === id}
              className={`c-inspector__tab${creatureId === id ? " is-active" : ""}`}
              onClick={() => setCreatureId(id)}
            >
              {BESTIARY_CREATURES[id].name.split(" ")[0]}
            </button>
          ))}
        </div>

        <div className="c-inspector__stage-wrap">
          <div ref={stageRef} className="c-inspector__stage" />
          {loading ? (
            <div className="c-inspector__loading">Cargando escultura 3D riggeada...</div>
          ) : null}
        </div>

        <div className="c-inspector__foot">
          <p className="c-inspector__lore">{creature.lore}</p>
          <div className="c-inspector__controls">
            <button
              type="button"
              className={`c-btn c-btn--ghost${paused ? " is-on" : ""}`}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
              <span>{paused ? "Reanudar esqueleto" : "Pausar esqueleto"}</span>
            </button>
            <button
              type="button"
              className="c-btn c-btn--ghost"
              onClick={() => resetCamRef.current?.()}
            >
              <RotateCcw size={14} />
              <span>Centrar 360</span>
            </button>
            <div className="c-inspector__moods" role="group" aria-label="Iluminación del visor">
              {(Object.keys(LIGHT_MOODS) as LightMood[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`c-altar__focus-pill${mood === m ? " is-active" : ""}`}
                  onClick={() => setMood(m)}
                  aria-pressed={mood === m}
                >
                  <Sun size={12} />
                  <span>{LIGHT_MOODS[m].label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(modalMarkup, document.body);
}
