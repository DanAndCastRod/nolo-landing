// Lienzo WebGL unico para NOLO CHAVES (KVS V01: Base oscura + acentos calidos + vibraciones frias):
// 1. Campo atmosferico nocturno en #inicio ([data-field]): brasas en Naranja Oxido (#CB5914) y Fuego Vivo (#EF640E)
//    sobre Negro Carbon (#090A07) y Verde Sombra (#1D221B), con chispa fria bajo el puntero y grano de grabado.
// 2. Ilustraciones y portadas (img[data-gl]): entrada por bloques (uReveal), duotono calido/frio tramado Bayer
//    y revelacion de la pintura original al pasar el puntero (uHover).
// 3. Medidor inferior de brasas ([data-bars]): barras instanciadas que suben con el scroll y el puntero.
// Se pausa automaticamente cuando alguna seccion 3D de rituales esta activa en pantalla.

import {
  ACESFilmicToneMapping,
  ClampToEdgeWrapping,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector4,
  WebGLRenderer,
} from "three";

const NOISE = /* glsl */ `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return s;
}`;

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FIELD_FRAG = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uVel;
uniform float uBurst;
uniform vec2 uPointer;
varying vec2 vUv;
${NOISE}
void main() {
  float asp = uRes.x / max(1.0, uRes.y);
  vec2 p = vec2(vUv.x * asp, vUv.y);

  float band = floor(vUv.y * 28.0);
  float on = step(0.74, hash(vec2(band * 1.7, floor(uTime * 8.0))));
  p.x += (hash(vec2(band, floor(uTime * 13.0))) - 0.5) * (abs(uVel) * 0.42 + uBurst * 0.52) * on;

  vec2 q = p * 1.3;
  float t = uTime * 0.11;
  vec2 w = vec2(fbm(q + vec2(t, -t)), fbm(q + vec2(4.1 - t, 2.3 + t)));
  float n = fbm(q + 2.1 * w + vec2(0.0, t * 1.6));

  float heat = smoothstep(0.55, 0.0, distance(vec2(vUv.x * asp, vUv.y), vec2(uPointer.x * asp, uPointer.y)));
  float v = n * 1.24 + heat * 0.44 - 0.3;
  v -= (1.0 - vUv.x) * 0.28;
  v += abs(uVel) * 0.12 + uBurst * 0.22;
  v = clamp(v, 0.0, 1.35);
  v = mix(v, floor(v * 6.0) / 6.0, 0.68);

  vec3 carbon = vec3(0.035, 0.039, 0.027);
  vec3 forest = vec3(0.114, 0.133, 0.106);
  vec3 oxide  = vec3(0.796, 0.349, 0.078);
  vec3 fire   = vec3(0.937, 0.392, 0.055);
  vec3 cold   = vec3(0.118, 0.227, 0.541);

  vec3 c = mix(carbon, forest, smoothstep(0.06, 0.38, v));
  c = mix(c, oxide, smoothstep(0.38, 0.72, v));
  c = mix(c, fire, smoothstep(0.72, 1.08, v));
  c += cold * heat * 0.28 * step(0.55, n);

  c += (hash(gl_FragCoord.xy + fract(uTime * 22.0) * 113.0) - 0.5) * 0.08;
  c *= 0.9 + 0.1 * step(0.5, fract(gl_FragCoord.y * 0.5));
  gl_FragColor = vec4(max(c, 0.0), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const PHOTO_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uSize;
uniform vec2 uMouse;
uniform float uHover;
uniform float uReveal;
uniform float uTime;
uniform float uVel;
uniform float uBurst;
varying vec2 vUv;
${NOISE}
float bayer2(vec2 a) {
  a = floor(a);
  return fract(a.x / 2.0 + a.y * a.y * 0.75);
}
float bayer(vec2 a) {
  return bayer2(0.5 * a) * 0.25 + bayer2(a);
}
void main() {
  vec2 uv = vUv;
  float gate = step(hash(vec2(floor(uv.y * 8.0), floor(uv.x * 3.0) + 3.1)), uReveal * 1.02 - 0.01);
  if (gate < 0.5) discard;

  float amt = abs(uVel) + uBurst;
  float sl = floor(uv.y * 26.0);
  float on = step(0.54, hash(vec2(sl * 0.7, floor(uTime * 7.0))));
  uv.x += (hash(vec2(sl, floor(uTime * 15.0))) - 0.5) * amt * 0.08 * on;

  vec2 d = uv - uMouse;
  float r = length(d * vec2(uSize.x / max(1.0, uSize.y), 1.0));
  uv -= d * smoothstep(0.5, 0.0, r) * 0.12 * uHover;

  float off = amt * 0.03 + uHover * 0.006 + 0.002;
  vec3 c;
  c.r = texture2D(uTex, uv + vec2(off, 0.0)).r;
  c.g = texture2D(uTex, uv).g;
  c.b = texture2D(uTex, uv - vec2(off, 0.0)).b;

  float l = dot(c, vec3(0.299, 0.587, 0.114));
  float lq = clamp(floor((l * 1.6 + (bayer(gl_FragCoord.xy) - 0.5) * 0.26) * 4.0) / 3.0, 0.0, 1.0);
  vec3 duo = mix(vec3(0.035, 0.039, 0.027), vec3(0.796, 0.349, 0.078), smoothstep(0.0, 0.62, lq));
  duo = mix(duo, vec3(0.953, 0.882, 0.761), smoothstep(0.62, 1.0, lq));
  // Al acercar el puntero o reposar en pantalla se muestra el arte pictorico en su paleta natural
  c = mix(duo, c * 1.08, 0.58 + 0.42 * uHover);

  c += (hash(gl_FragCoord.xy + fract(uTime * 20.0) * 71.0) - 0.5) * 0.06;
  gl_FragColor = vec4(max(c, 0.0), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const BARS_VERT = /* glsl */ `
attribute float aI;
uniform vec4 uRect;
uniform float uCount;
uniform float uTime;
uniform float uVel;
uniform float uPx;
varying vec2 vB;
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
void main() {
  float tq = floor(uTime * 9.0);
  float f = fract(uTime * 9.0);
  float lvl = mix(hash(vec2(aI * 91.7, tq)), hash(vec2(aI * 91.7, tq + 1.0)), f * f);
  float env = 0.25 + 0.75 * pow(sin(aI * 3.14159), 0.65);
  float near = smoothstep(0.2, 0.0, abs(aI - uPx));
  float hgt = clamp((0.08 + 0.45 * lvl) * env + near * 0.44 + abs(uVel) * 0.65 * lvl, 0.04, 1.0);
  float bw = uRect.z / uCount;
  float x = uRect.x - uRect.z * 0.5 + (aI * (uCount - 1.0) + 0.5) * bw + position.x * bw * 0.58;
  float y = uRect.y - uRect.w * 0.5 + (position.y + 0.5) * uRect.w * hgt;
  vB = vec2(position.x + 0.5, (position.y + 0.5) * hgt);
  gl_Position = projectionMatrix * viewMatrix * vec4(x, y, 0.0, 1.0);
}`;

const BARS_FRAG = /* glsl */ `
precision mediump float;
uniform float uSegs;
varying vec2 vB;
void main() {
  float seg = step(0.32, fract(vB.y * uSegs));
  if (seg < 0.5) discard;
  vec3 c = mix(vec3(0.796, 0.349, 0.078), vec3(0.953, 0.882, 0.761), smoothstep(0.58, 0.96, vB.y));
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

type Photo = {
  img: HTMLImageElement;
  mesh: Mesh;
  mat: ShaderMaterial;
  tex: Texture | null;
  visible: boolean;
  hover: number;
  reveal: number;
  seenAt: number;
  revealAt: number;
  rot: number;
};

export type HogueraGl = { destroy: () => void; burst: (v?: number) => void };

function rest() {
  return new Promise<void>((resolve) => {
    const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o: { timeout: number }) => number })
      .requestIdleCallback;
    if (ric) ric(() => resolve(), { timeout: 600 });
    else window.setTimeout(resolve, 60);
  });
}

export async function createHoguera(opts: {
  host: HTMLElement;
  field: HTMLElement | null;
  bars: HTMLElement | null;
  images: HTMLImageElement[];
  rituals: HTMLElement[];
  finePointer: boolean;
  onLost: () => void;
  onPhoto: (img: HTMLImageElement) => void;
}): Promise<HogueraGl> {
  const renderer = new WebGLRenderer({
    alpha: true,
    antialias: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.finePointer ? 1.5 : 1.25));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const canvas = renderer.domElement;
  opts.host.appendChild(canvas);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const geo = new PlaneGeometry(1, 1);

  const shared = {
    uTime: { value: 0 },
    uVel: { value: 0 },
    uBurst: { value: 0 },
  };

  let fieldMesh: Mesh | null = null;
  let fieldMat: ShaderMaterial | null = null;
  if (opts.field) {
    fieldMat = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FIELD_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        ...shared,
        uRes: { value: new Vector2(1, 1) },
        uPointer: { value: new Vector2(0.72, 0.55) },
      },
    });
    fieldMesh = new Mesh(geo, fieldMat);
    fieldMesh.frustumCulled = false;
    fieldMesh.renderOrder = 0;
    scene.add(fieldMesh);
  }

  let barsMesh: InstancedMesh | null = null;
  let barsMat: ShaderMaterial | null = null;
  let barsGeo: PlaneGeometry | null = null;
  if (opts.bars) {
    const count = opts.finePointer ? 60 : 38;
    barsGeo = new PlaneGeometry(1, 1);
    const ids = new Float32Array(count);
    for (let i = 0; i < count; i++) ids[i] = i / (count - 1);
    barsGeo.setAttribute("aI", new InstancedBufferAttribute(ids, 1));
    barsMat = new ShaderMaterial({
      vertexShader: BARS_VERT,
      fragmentShader: BARS_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        ...shared,
        uRect: { value: new Vector4(0, 0, 100, 40) },
        uCount: { value: count },
        uPx: { value: -1 },
        uSegs: { value: 8 },
      },
    });
    barsMesh = new InstancedMesh(barsGeo, barsMat, count);
    barsMesh.frustumCulled = false;
    barsMesh.renderOrder = 1;
    scene.add(barsMesh);
  }

  const loader = new TextureLoader();
  const photos: Photo[] = opts.images.map((img) => {
    const mat = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: PHOTO_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        ...shared,
        uTex: { value: null },
        uSize: { value: new Vector2(1, 1) },
        uMouse: { value: new Vector2(0.5, 0.5) },
        uHover: { value: 0 },
        uReveal: { value: 0 },
      },
    });
    const mesh = new Mesh(geo, mat);
    mesh.visible = false;
    mesh.renderOrder = 2;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return {
      img,
      mesh,
      mat,
      tex: null,
      visible: false,
      hover: 0,
      reveal: 0,
      seenAt: -1,
      revealAt: -1,
      rot: Number(img.dataset.rot || 0),
    };
  });

  let dead = false;
  const loadPhoto = (p: Photo) => {
    if (p.tex || p.seenAt === -2) return;
    p.seenAt = -2;
    const go = () =>
      loader.load(p.img.currentSrc || p.img.src, (t) => {
        if (dead) {
          t.dispose();
          return;
        }
        t.colorSpace = SRGBColorSpace;
        t.minFilter = LinearFilter;
        t.magFilter = LinearFilter;
        t.generateMipmaps = false;
        t.wrapS = t.wrapT = ClampToEdgeWrapping;
        p.tex = t;
        p.mat.uniforms.uTex.value = t;
        p.seenAt = performance.now();
        opts.onPhoto(p.img);
      });
    if (p.img.complete && p.img.naturalWidth) go();
    else p.img.addEventListener("load", go, { once: true });
  };

  let w = 1;
  let h = 1;
  const resize = () => {
    w = window.innerWidth;
    h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  const ptr = { x: -1e4, y: -1e4, at: -1e9 };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.at = performance.now();
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const byEl = new Map<Element, Photo>();
  photos.forEach((p) => byEl.set(p.img, p));
  const ritualSeen = new Set<Element>();
  let fieldSeen = !!opts.field;

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.target === opts.field) {
          fieldSeen = e.isIntersecting;
          continue;
        }
        if (opts.rituals.includes(e.target as HTMLElement)) {
          if (e.isIntersecting) ritualSeen.add(e.target);
          else ritualSeen.delete(e.target);
          continue;
        }
        const p = byEl.get(e.target);
        if (!p) continue;
        p.visible = e.isIntersecting;
        if (e.isIntersecting) loadPhoto(p);
        else p.mesh.visible = false;
      }
      wake();
    },
    { rootMargin: "20% 0px 20% 0px" }
  );
  photos.forEach((p) => io.observe(p.img));
  opts.rituals.forEach((r) => io.observe(r));
  if (opts.field) io.observe(opts.field);

  let raf = 0;
  let last = performance.now();
  let time = 0;
  let vel = 0;
  let burst = 0;
  let lastY = window.scrollY;
  let cleared = false;

  const wake = () => {
    if (!raf && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  const onVis = () => wake();
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("scroll", wake, { passive: true });

  function frame(now: number) {
    raf = 0;
    if (document.hidden) return;
    const ritualInView = opts.rituals.some((rt) => {
      const b = rt.getBoundingClientRect();
      return b.bottom > 0 && b.top < h;
    });
    const fieldRect = opts.field ? opts.field.getBoundingClientRect() : null;
    const fieldInView = !!fieldRect && fieldRect.bottom > 0 && fieldRect.top < h;
    const photoInView = photos.some((p) => {
      if (!p.visible && !p.tex) return false;
      const b = p.img.getBoundingClientRect();
      return b.width > 0 && b.bottom > -40 && b.top < h + 40;
    });
    // Si una escena 3D de rituales esta en pantalla, pausar el lienzo de fondo para evitar competencia GPU
    const blockedByRitual = (ritualSeen.size > 0 || ritualInView) && !fieldInView && !photoInView;
    const any = !blockedByRitual && (fieldSeen || fieldInView || photoInView);
    if (!any) {
      if (!cleared) {
        renderer.clear();
        cleared = true;
      }
      return;
    }
    cleared = false;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;

    const y = window.scrollY;
    const raw = (y - lastY) / Math.max(dt, 0.001) / 2600;
    lastY = y;
    vel += (Math.max(-1.6, Math.min(1.6, raw)) - vel) * (1 - Math.exp(-dt * 9));
    burst *= Math.exp(-dt * 5.5);
    shared.uTime.value = time;
    shared.uVel.value = vel;
    shared.uBurst.value = burst;
    const live = now - ptr.at < 4000;

    if (fieldMesh && fieldMat && fieldRect) {
      fieldMesh.visible = fieldInView;
      if (fieldMesh.visible) {
        fieldMesh.position.set(fieldRect.left + fieldRect.width / 2 - w / 2, h / 2 - (fieldRect.top + fieldRect.height / 2), 0);
        fieldMesh.scale.set(fieldRect.width, fieldRect.height, 1);
        (fieldMat.uniforms.uRes.value as Vector2).set(fieldRect.width, fieldRect.height);
        const fp = fieldMat.uniforms.uPointer.value as Vector2;
        const tx = live ? (ptr.x - fieldRect.left) / Math.max(1, fieldRect.width) : 0.72 + Math.sin(time * 0.28) * 0.16;
        const ty = live ? 1 - (ptr.y - fieldRect.top) / Math.max(1, fieldRect.height) : 0.52 + Math.cos(time * 0.24) * 0.18;
        const k = 1 - Math.exp(-dt * 4);
        fp.x += (tx - fp.x) * k;
        fp.y += (ty - fp.y) * k;
      }
    }

    if (barsMesh && barsMat && opts.bars) {
      const r = opts.bars.getBoundingClientRect();
      barsMesh.visible = r.bottom > 0 && r.top < h && r.width > 0;
      if (barsMesh.visible) {
        (barsMat.uniforms.uRect.value as Vector4).set(
          r.left + r.width / 2 - w / 2,
          h / 2 - (r.top + r.height / 2),
          r.width,
          r.height
        );
        barsMat.uniforms.uPx.value = live && ptr.y > r.top - 260 ? (ptr.x - r.left) / r.width : -1;
        barsMat.uniforms.uSegs.value = Math.max(6, Math.round(r.height / 9));
      }
    }

    for (const p of photos) {
      if (!p.tex) continue;
      const r = p.img.getBoundingClientRect();
      const on = r.width > 0 && r.bottom > -40 && r.top < h + 40;
      p.mesh.visible = on;
      if (!on) continue;
      const pw = p.img.offsetWidth;
      const ph = p.img.offsetHeight;
      p.mesh.position.set(r.left + r.width / 2 - w / 2, h / 2 - (r.top + r.height / 2), 0);
      p.mesh.scale.set(pw, ph, 1);
      p.mesh.rotation.z = (-p.rot * Math.PI) / 180;
      (p.mat.uniforms.uSize.value as Vector2).set(pw, ph);
      const inside = live && ptr.x >= r.left && ptr.x <= r.right && ptr.y >= r.top && ptr.y <= r.bottom;
      p.hover += ((inside ? 1 : 0) - p.hover) * (1 - Math.exp(-dt * (inside ? 14 : 6)));
      p.mat.uniforms.uHover.value = p.hover;
      if (inside) {
        (p.mat.uniforms.uMouse.value as Vector2).set(
          (ptr.x - r.left) / Math.max(1, r.width),
          1 - (ptr.y - r.top) / Math.max(1, r.height)
        );
      }
      if (p.reveal < 1 && r.top < h * 0.94) {
        if (p.revealAt < 0) p.revealAt = now;
        p.reveal = Math.min(1, Math.floor(((now - p.revealAt) / 420) * 6) / 6 + 1 / 6);
        p.mat.uniforms.uReveal.value = p.reveal;
      }
    }

    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    opts.onLost();
  };
  canvas.addEventListener("webglcontextlost", handleContextLost);

  await rest();
  photos.forEach((p) => (p.mesh.visible = true));
  try {
    await renderer.compileAsync(scene, camera);
  } catch {
    /* compila al primer render */
  }
  photos.forEach((p) => (p.mesh.visible = false));
  wake();

  return {
    burst(v = 1) {
      burst = Math.max(burst, v);
      wake();
    },
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("scroll", wake);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      for (const p of photos) {
        scene.remove(p.mesh);
        p.mat.dispose();
        p.tex?.dispose();
      }
      if (fieldMesh) scene.remove(fieldMesh);
      fieldMat?.dispose();
      if (barsMesh) {
        scene.remove(barsMesh);
        barsMesh.dispose();
      }
      barsMat?.dispose();
      barsGeo?.dispose();
      geo.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
