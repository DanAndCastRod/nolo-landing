// Lienzo WebGL atmosferico propio para NOLO CHAVES (KVS V01 vigente):
// Luz organica de antorcha y particulas de brasa/ceniza ascendente con temperatura
// cromatica adaptable por capitulo (Fogata, Corcel, Phoenix y pergamino del Bestiario).

import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from "three";

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;
uniform float uChapter;
uniform float uPaper;
uniform float uBeat;
uniform vec2 uPointer;
uniform float uPointerLive;
varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float embersLayer(vec2 uv, float asp, float scale, float speed, float seed) {
  vec2 p = vec2(uv.x * asp, uv.y) * scale;
  p.y -= uTime * speed + uScroll * 0.0005 * scale;
  p.x += sin(p.y * 0.8 + uTime * 0.7 + seed) * 0.35;
  vec2 cell = floor(p);
  vec2 local = fract(p) - 0.5;
  float h = hash(cell + seed);
  if (h < 0.82) return 0.0;
  vec2 jitter = vec2(hash(cell + 19.3) - 0.5, hash(cell + 71.7) - 0.5) * 0.52;
  float d = length(local - jitter);
  float r = mix(0.04, 0.11, hash(cell + 41.1)) * (1.0 + uBeat * 0.45);
  return smoothstep(r, 0.0, d) * smoothstep(0.82, 0.99, h);
}

void main() {
  float asp = uRes.x / max(1.0, uRes.y);
  vec2 ptrPos = vec2(uPointer.x * asp, uPointer.y);
  vec2 curPos = vec2(vUv.x * asp, vUv.y);
  float dPtr = distance(curPos, ptrPos);

  // Halo organico de antorcha siguiendo al puntero en la oscuridad
  float torch = exp(-dPtr * dPtr * 3.4) * uPointerLive * (0.28 + uBeat * 0.14);
  float hearth = exp(-distance(curPos, vec2(0.5 * asp, 0.18)) * 1.45) * (0.14 + uBeat * 0.12);

  // Calidez por capitulo: 0 Fogata (#EF640E), 1 Corcel (#22B8CF), 2 Phoenix (#F59E0B)
  vec3 emberWarm = vec3(0.937, 0.392, 0.055);
  vec3 corcelCold = vec3(0.133, 0.722, 0.812);
  vec3 phoenixGold = vec3(0.961, 0.620, 0.043);
  vec3 oxide = vec3(0.796, 0.349, 0.078);

  float w0 = clamp(1.0 - abs(uChapter - 0.0), 0.0, 1.0);
  float w1 = clamp(1.0 - abs(uChapter - 1.0), 0.0, 1.0);
  float w2 = clamp(1.0 - abs(uChapter - 2.0), 0.0, 1.0);
  float wSum = max(0.001, w0 + w1 + w2);
  vec3 activeColor = (emberWarm * w0 + mix(emberWarm, corcelCold, 0.72) * w1 + phoenixGold * w2) / wSum;

  // Tres planos de brasas y ceniza en ascenso lento
  float e1 = embersLayer(vUv, asp, 9.0, 0.36, 1.7);
  float e2 = embersLayer(vUv, asp, 16.0, 0.58, 8.3) * 0.7;
  float e3 = embersLayer(vUv, asp, 26.0, 0.84, 15.1) * 0.45;
  float sparks = clamp(e1 + e2 + e3, 0.0, 1.0);

  // Neblina suave en parte baja
  float haze = vnoise(vec2(curPos.x * 2.1 + uTime * 0.05, curPos.y * 2.4 - uTime * 0.08));
  float mist = haze * smoothstep(0.65, 0.0, vUv.y) * 0.08;

  vec3 col = mix(oxide, activeColor, 0.55) * (torch + hearth + mist) + activeColor * sparks * (0.95 + uBeat * 0.5);
  float alpha = clamp((torch * 0.85 + hearth * 0.65 + mist + sparks * 0.92) * (1.0 - uPaper * 0.82), 0.0, 0.95);

  if (alpha < 0.008) discard;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), alpha);
}`;

export type BrasasGl = {
  destroy: () => void;
  setChapter: (idx: number, paperMode?: number) => void;
  setPaused: (paused: boolean) => void;
  pulse: (amt?: number) => void;
};

export async function createBrasas(opts: {
  host: HTMLElement;
  finePointer: boolean;
  onLost: () => void;
}): Promise<BrasasGl> {
  const renderer = new WebGLRenderer({
    alpha: true,
    antialias: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.finePointer ? 1.4 : 1.15));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;

  const canvas = renderer.domElement;
  opts.host.appendChild(canvas);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const geo = new PlaneGeometry(2, 2);

  const uniforms = {
    uRes: { value: new Vector2(1, 1) },
    uTime: { value: 0 },
    uScroll: { value: window.scrollY },
    uChapter: { value: 0 },
    uPaper: { value: 0 },
    uBeat: { value: 0 },
    uPointer: { value: new Vector2(0.5, 0.5) },
    uPointerLive: { value: 0 },
  };

  const mat = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms,
  });

  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  scene.add(mesh);

  let w = 1;
  let h = 1;
  const resize = () => {
    w = Math.max(1, window.innerWidth);
    h = Math.max(1, window.innerHeight);
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
  };
  resize();
  window.addEventListener("resize", resize);

  const ptr = { x: 0.5, y: 0.5, at: -1e9 };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    ptr.x = e.clientX / w;
    ptr.y = 1 - e.clientY / h;
    ptr.at = performance.now();
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  let dead = false;
  let paused = false;
  let raf = 0;
  let last = performance.now();
  let time = 0;
  let targetChapter = 0;
  let targetPaper = 0;
  let beat = 0;

  const tick = (now: number) => {
    raf = 0;
    if (dead || document.hidden || paused) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    time += dt;

    uniforms.uTime.value = time;
    uniforms.uScroll.value = window.scrollY;
    uniforms.uChapter.value += (targetChapter - uniforms.uChapter.value) * (1 - Math.exp(-dt * 2.8));
    uniforms.uPaper.value += (targetPaper - uniforms.uPaper.value) * (1 - Math.exp(-dt * 4));
    beat *= Math.exp(-dt * 5.0);
    uniforms.uBeat.value = beat;

    const live = now - ptr.at < 4000 ? 1 : 0;
    uniforms.uPointerLive.value += (live - uniforms.uPointerLive.value) * (1 - Math.exp(-dt * 5));
    uniforms.uPointer.value.x += (ptr.x - uniforms.uPointer.value.x) * (1 - Math.exp(-dt * 7));
    uniforms.uPointer.value.y += (ptr.y - uniforms.uPointer.value.y) * (1 - Math.exp(-dt * 7));

    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (!dead && !paused && !raf && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  const onVis = () => wake();
  document.addEventListener("visibilitychange", onVis);

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    opts.onLost();
  };
  canvas.addEventListener("webglcontextlost", handleContextLost);

  try {
    await renderer.compileAsync(scene, camera);
  } catch {
    /* compila al primer cuadro */
  }
  wake();

  return {
    setChapter(idx: number, paperMode = 0) {
      targetChapter = idx;
      targetPaper = paperMode;
    },
    setPaused(nextPaused: boolean) {
      paused = nextPaused;
      if (paused) {
        cancelAnimationFrame(raf);
        raf = 0;
        renderer.clear();
      } else {
        wake();
      }
    },
    pulse(amt = 0.85) {
      beat = Math.min(1.3, Math.max(beat, amt));
      wake();
    },
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      raf = 0;
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      scene.remove(mesh);
      mat.dispose();
      geo.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
