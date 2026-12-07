"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * Escenas rituales de los álbumes II y III:
 * - "corcel": llanura nocturna azul con un corcel anatómico galopando en
 *   círculo bajo una luna enorme, con crin y cola espectrales de fuego
 *   azul y polvo tras los cascos.
 * - "phoenix": páramo de brasas con un ave hecha íntegramente de fuego
 *   (siluetas enmascaradas con ruido FBM) ascendiendo en espiral.
 */

const SIMPLEX_2D = /* glsl */ `
vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                      -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m; m = m*m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * snoise(p);
    p *= 2.1;
    a *= 0.5;
  }
  return v;
}
`;

/** Dibuja una silueta blanca sobre canvas transparente y la devuelve como textura. */
function makeMaskTexture(
  width: number,
  height: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#ffffff";
  draw(g, width, height);
  return new THREE.CanvasTexture(canvas);
}

export default function RitualScene({
  variant,
  onReady,
  expanded = false,
}: {
  variant: "corcel" | "phoenix";
  onReady?: () => void;
  expanded?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const expandedRef = useRef(expanded);
  expandedRef.current = expanded;
  const controlsSyncRef = useRef<((isExpanded: boolean) => void) | null>(null);

  useEffect(() => {
    controlsSyncRef.current?.(expanded);
  }, [expanded]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.45));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const isCorcel = variant === "corcel";
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isCorcel ? 0x050a18 : 0x0b0503);
    scene.fog = new THREE.FogExp2(isCorcel ? 0x0a1430 : 0x160903, 0.026);

    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      220
    );
    camera.position.set(isCorcel ? 9 : 7.2, isCorcel ? 3.1 : 3.4, isCorcel ? 11 : 9.2);

    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isCoarse) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(container.clientWidth, container.clientHeight),
        isCorcel ? 0.36 : 0.42,
        0.52,
        0.72
      );
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, isCorcel ? 1.35 : 3.2, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 5;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.autoRotate = !prefersReducedMotion;
    controls.autoRotateSpeed = 0.38;
    const syncControlsMode = (isExpanded: boolean) => {
      controls.enableZoom = isExpanded;
      controls.enabled = isExpanded || !isCoarse;
      renderer.domElement.style.touchAction = isExpanded ? "none" : "pan-y";
    };
    controlsSyncRef.current = syncControlsMode;
    syncControlsMode(expandedRef.current);
    const stopAutoRotate = () => {
      controls.autoRotate = false;
    };
    controls.addEventListener("start", stopAutoRotate);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(obj: T): T => {
      disposables.push(obj);
      return obj;
    };

    const glowTexture = (() => {
      const size = 128;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const g = canvas.getContext("2d")!;
      const grad = g.createRadialGradient(
        size / 2, size / 2, 0,
        size / 2, size / 2, size / 2
      );
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.35, "rgba(255,255,255,0.35)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      return track(new THREE.CanvasTexture(canvas));
    })();

    const contactShadowTexture = (() => {
      const size = 128;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const g = canvas.getContext("2d")!;
      const grad = g.createRadialGradient(
        size / 2, size / 2, size * 0.06,
        size / 2, size / 2, size * 0.49
      );
      grad.addColorStop(0, "rgba(2, 5, 12, 0.78)");
      grad.addColorStop(0.55, "rgba(2, 5, 12, 0.36)");
      grad.addColorStop(1, "rgba(2, 5, 12, 0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      return track(new THREE.CanvasTexture(canvas));
    })();

    // ---------- Fuego enmascarado: silueta + FBM (alas, crin, colas) ----------
    const fireUniforms = { uTime: { value: 0 } };
    const makeFireMaterial = (
      mask: THREE.Texture,
      deep: THREE.Color,
      mid: THREE.Color,
      core: THREE.Color,
      speed: number,
      alpha = 0.9,
      ripple = 0
    ) =>
      track(
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          uniforms: {
            uTime: fireUniforms.uTime,
            uMask: { value: mask },
            uDeep: { value: deep },
            uMid: { value: mid },
            uCore: { value: core },
            uSpeed: { value: speed },
            uAlpha: { value: alpha },
            uRipple: { value: ripple },
          },
          vertexShader: /* glsl */ `
            uniform float uTime;
            uniform float uRipple;
            varying vec2 vUv;
            void main() {
              vUv = uv;
              vec3 p = position;
              // Ondeo tipo bandera: crece hacia el extremo libre
              float edge = abs(uv.x - 0.5) * 2.0;
              p.z += sin(uTime * 3.2 + uv.x * 7.0) * uRipple * edge;
              p.y += cos(uTime * 2.4 + uv.x * 5.0) * uRipple * 0.5 * edge;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
            }
          `,
          fragmentShader: /* glsl */ `
            uniform sampler2D uMask;
            uniform float uTime;
            uniform float uSpeed;
            uniform float uAlpha;
            uniform vec3 uDeep;
            uniform vec3 uMid;
            uniform vec3 uCore;
            varying vec2 vUv;
            ${SIMPLEX_2D}
            void main() {
              float mask = texture2D(uMask, vUv).a;
              if (mask < 0.02) discard;
              float n = fbm(vec2(vUv.x * 3.5 - uTime * uSpeed, vUv.y * 3.5 - uTime * uSpeed * 0.55));
              n = n * 0.5 + 0.5;
              float d = mask * (0.45 + 0.65 * n);
              float alpha = smoothstep(0.18, 0.5, d);
              if (alpha < 0.01) discard;
              vec3 col = mix(uDeep, uMid, smoothstep(0.25, 0.62, d));
              col = mix(col, uCore, smoothstep(0.68, 0.98, d));
              gl_FragColor = vec4(col, alpha * uAlpha);
            }
          `,
        })
      );

    // ---------- Estrellas ----------
    {
      const N = 500;
      const positions = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const r = 90 + Math.random() * 40;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 0.95);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi) + 2;
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      scene.add(
        new THREE.Points(
          geo,
          track(
            new THREE.PointsMaterial({
              color: isCorcel ? 0xcdd8ff : 0xffd9b0,
              map: glowTexture,
              size: 0.55,
              sizeAttenuation: true,
              fog: false,
              transparent: true,
              opacity: isCorcel ? 0.9 : 0.5,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          )
        )
      );
    }

    // ---------- Suelo ----------
    {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const g = canvas.getContext("2d")!;
      g.fillStyle = isCorcel ? "#0b1526" : "#140b06";
      g.fillRect(0, 0, 256, 256);
      const spotColors = isCorcel
        ? ["#0e1c33", "#081020"]
        : ["#241107", "#0c0603", "#3a1505"];
      for (const color of spotColors) {
        g.globalAlpha = 0.4;
        g.fillStyle = color;
        for (let i = 0; i < 180; i++) {
          const r = 1 + Math.random() * 8;
          g.beginPath();
          g.arc(Math.random() * 256, Math.random() * 256, r, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.globalAlpha = 1;
      const tex = track(new THREE.CanvasTexture(canvas));
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(12, 12);
      tex.colorSpace = THREE.SRGBColorSpace;

      const geo = track(new THREE.PlaneGeometry(200, 200, 48, 48));
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const dist = Math.hypot(x, y);
        const flatten = THREE.MathUtils.smoothstep(dist, 8, 20);
        pos.setZ(i, (Math.sin(x * 0.15) * Math.cos(y * 0.12) * 1.4) * flatten);
      }
      geo.computeVertexNormals();
      const mat = track(
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 1,
          ...(isCorcel
            ? {}
            : {
                emissive: 0xff4d1a,
                emissiveMap: tex,
                emissiveIntensity: 0.5,
              }),
        })
      );
      const ground = new THREE.Mesh(geo, mat);
      ground.rotation.x = -Math.PI / 2;
      scene.add(ground);
    }

    // ---------- Luces ----------
    if (isCorcel) {
      scene.add(new THREE.HemisphereLight(0x5b7ec8, 0x0b1324, 1.35));
      const moonLight = new THREE.DirectionalLight(0xbcd2ff, 2.1);
      moonLight.position.set(-24, 22, -32);
      scene.add(moonLight);
      // Contraluz lateral lunar amplio sin puntos especulares duros sobre la grupa
      const rim = new THREE.DirectionalLight(0x6b8fd6, 1.25);
      rim.position.set(18, 11, 22);
      scene.add(rim);
    } else {
      scene.add(new THREE.HemisphereLight(0xffad60, 0x2c0e04, 1.38));
      const emberKey = new THREE.DirectionalLight(0xff9442, 1.55);
      emberKey.position.set(12, 16, 14);
      scene.add(emberKey);
    }

    // ---------- Estela compartida (polvo lunar de cascos o estela ignea de cola) ----------
    const TRAIL_N = isCoarse ? 130 : 240;
    const trailGeo = track(new THREE.BufferGeometry());
    const trailPositions = new Float32Array(TRAIL_N * 3);
    const trailLife = new Float32Array(TRAIL_N).fill(99);
    const trailVel = new Float32Array(TRAIL_N * 3);
    trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
    const trailMat = track(
      new THREE.PointsMaterial({
        map: glowTexture,
        color: isCorcel ? 0x7fa4e8 : 0xff7b2e,
        size: isCorcel ? 0.36 : 0.28,
        transparent: true,
        opacity: isCorcel ? 0.52 : 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(new THREE.Points(trailGeo, trailMat));
    let trailCursor = 0;
    const emitTrail = (
      x: number,
      y: number,
      z: number,
      vxExtra = 0,
      vyExtra = 0,
      vzExtra = 0
    ) => {
      const i = trailCursor++ % TRAIL_N;
      trailPositions[i * 3] = x + (Math.random() - 0.5) * 0.16;
      trailPositions[i * 3 + 1] = y + (Math.random() - 0.5) * 0.08;
      trailPositions[i * 3 + 2] = z + (Math.random() - 0.5) * 0.16;
      trailLife[i] = 0;
      trailVel[i * 3] = (Math.random() - 0.5) * 0.55 + vxExtra;
      trailVel[i * 3 + 1] =
        (isCorcel ? 0.32 + Math.random() * 0.48 : 0.08 + Math.random() * 0.36) +
        vyExtra;
      trailVel[i * 3 + 2] = (Math.random() - 0.5) * 0.55 + vzExtra;
    };

    // ---------- CORCEL: anatomía y galope ----------
    const horse = new THREE.Group();
    const proceduralHorseBody = new THREE.Group();
    // Alinea la geometria procedural (+X) al frente estandar (+Z) del rig esqueletico
    proceduralHorseBody.rotation.y = -Math.PI / 2;
    horse.add(proceduralHorseBody);
    // Piernas: [pivote superior, pivote inferior (rodilla/corvejón)]
    const legs: { upper: THREE.Group; lower: THREE.Group; phase: number; front: boolean }[] =
      [];
    const headGroup = new THREE.Group();
    if (isCorcel) {
      // Luna gigante
      const moon = new THREE.Mesh(
        track(new THREE.SphereGeometry(9, 28, 28)),
        track(new THREE.MeshBasicMaterial({ color: 0xdfe8ff, fog: false }))
      );
      moon.position.set(-38, 20, -55);
      scene.add(moon);
      const halo = new THREE.Sprite(
        track(
          new THREE.SpriteMaterial({
            map: glowTexture,
            color: 0x9db4ff,
            transparent: true,
            opacity: 0.55,
            fog: false,
            depthWrite: false,
          })
        )
      );
      halo.scale.setScalar(55);
      halo.position.copy(moon.position);
      scene.add(halo);

      // Siluetas de pinos en el horizonte
      const N = 70;
      const coneGeo = track(new THREE.ConeGeometry(1.6, 5.5, 6));
      coneGeo.translate(0, 2.75, 0);
      const coneMat = track(
        new THREE.MeshStandardMaterial({ color: 0x060c18, roughness: 1 })
      );
      const cones = new THREE.InstancedMesh(coneGeo, coneMat, N);
      const m = new THREE.Matrix4();
      for (let i = 0; i < N; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 32 + Math.random() * 45;
        const s = 0.8 + Math.random() * 1.8;
        m.makeScale(s, s, s);
        m.setPosition(Math.cos(a) * r, 0, Math.sin(a) * r);
        cones.setMatrixAt(i, m);
      }
      scene.add(cones);

      const coat = track(
        new THREE.MeshStandardMaterial({ color: 0x151f38, roughness: 0.6 })
      );

      // Cuerpo: barril + pecho + grupa
      const barrel = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.3, 0.85, 4, 12)),
        coat
      );
      barrel.rotation.z = Math.PI / 2;
      barrel.position.y = 1.14;
      proceduralHorseBody.add(barrel);
      const chest = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 12, 12)), coat);
      chest.scale.set(1, 0.95, 0.85);
      chest.position.set(0.5, 1.16, 0);
      proceduralHorseBody.add(chest);
      const hind = new THREE.Mesh(track(new THREE.SphereGeometry(0.34, 12, 12)), coat);
      hind.scale.set(1.05, 1, 0.85);
      hind.position.set(-0.46, 1.2, 0);
      proceduralHorseBody.add(hind);

      // Cuello curvo (tubo sobre una curva)
      const neckCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.5, 1.25, 0),
        new THREE.Vector3(0.78, 1.58, 0),
        new THREE.Vector3(0.95, 1.88, 0),
      ]);
      const neck = new THREE.Mesh(
        track(new THREE.TubeGeometry(neckCurve, 8, 0.13, 8)),
        coat
      );
      proceduralHorseBody.add(neck);

      // Cabeza articulada
      headGroup.position.set(0.97, 1.92, 0);
      const skull = new THREE.Mesh(track(new THREE.SphereGeometry(0.13, 10, 10)), coat);
      skull.scale.set(1.15, 0.95, 0.8);
      headGroup.add(skull);
      const muzzle = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.065, 0.17, 4, 8)),
        coat
      );
      muzzle.rotation.z = -1.15;
      muzzle.position.set(0.17, -0.06, 0);
      headGroup.add(muzzle);
      const earGeo = track(new THREE.ConeGeometry(0.032, 0.11, 4));
      for (const side of [-1, 1]) {
        const ear = new THREE.Mesh(earGeo, coat);
        ear.position.set(-0.04, 0.13, side * 0.055);
        ear.rotation.x = side * 0.25;
        headGroup.add(ear);
      }
      proceduralHorseBody.add(headGroup);

      // Patas articuladas: muslo + caña con rodilla/corvejón + casco
      const upperGeo = track(new THREE.CapsuleGeometry(0.05, 0.34, 4, 8));
      upperGeo.translate(0, -0.19, 0);
      const lowerGeo = track(new THREE.CapsuleGeometry(0.034, 0.32, 4, 8));
      lowerGeo.translate(0, -0.17, 0);
      const hoofGeo = track(new THREE.CylinderGeometry(0.048, 0.055, 0.07, 8));
      // Galope rotatorio: delanteras casi juntas, traseras en contrafase
      const legSpecs = [
        { x: 0.48, z: 0.16, phase: 0.0, front: true },
        { x: 0.52, z: -0.16, phase: 0.85, front: true },
        { x: -0.44, z: 0.17, phase: 3.3, front: false },
        { x: -0.48, z: -0.17, phase: 4.1, front: false },
      ];
      for (const spec of legSpecs) {
        const upper = new THREE.Group();
        upper.position.set(spec.x, 1.08, spec.z);
        upper.add(new THREE.Mesh(upperGeo, coat));
        const lower = new THREE.Group();
        lower.position.y = -0.38;
        lower.add(new THREE.Mesh(lowerGeo, coat));
        const hoof = new THREE.Mesh(hoofGeo, coat);
        hoof.position.y = -0.36;
        lower.add(hoof);
        upper.add(lower);
        proceduralHorseBody.add(upper);
        legs.push({ upper, lower, phase: spec.phase, front: spec.front });
      }

      // Cola física (tubo) rematada en fuego azul
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.6, 1.32, 0),
        new THREE.Vector3(-0.85, 1.1, 0),
        new THREE.Vector3(-0.98, 0.85, 0),
      ]);
      proceduralHorseBody.add(
        new THREE.Mesh(track(new THREE.TubeGeometry(tailCurve, 6, 0.045, 6)), coat)
      );

      // Crin y cola espectrales: cintas de fuego azul
      const ribbonMask = track(
        makeMaskTexture(128, 256, (g, w, h) => {
          g.beginPath();
          g.moveTo(w * 0.5, 0);
          g.quadraticCurveTo(w * 0.95, h * 0.35, w * 0.6, h);
          g.lineTo(w * 0.4, h);
          g.quadraticCurveTo(w * 0.05, h * 0.35, w * 0.5, 0);
          g.fill();
        })
      );
      const blueFire = makeFireMaterial(
        ribbonMask,
        new THREE.Color(0.04, 0.1, 0.38),
        new THREE.Color(0.25, 0.45, 1.0),
        new THREE.Color(0.8, 0.92, 1.0),
        1.4
      );
      const maneGeo = track(new THREE.PlaneGeometry(0.34, 0.95, 1, 8));
      const mane = new THREE.Mesh(maneGeo, blueFire);
      mane.position.set(0.62, 1.78, 0);
      mane.rotation.z = 2.25;
      proceduralHorseBody.add(mane);
      const tailFireGeo = track(new THREE.PlaneGeometry(0.4, 1.3, 1, 8));
      const tailFire = new THREE.Mesh(tailFireGeo, blueFire);
      tailFire.position.set(-1.0, 0.9, 0);
      tailFire.rotation.z = 2.7;
      proceduralHorseBody.add(tailFire);

      // Iluminacion lunar amplia y elevada para definir el pelaje sin puntos quemados
      const horseKeyLight = new THREE.PointLight(0xb8d0ff, 11, 22, 1.4);
      horseKeyLight.position.set(2.4, 3.8, 2.6);
      horse.add(horseKeyLight);
      const horseRimLight = new THREE.PointLight(0x5b8eff, 8.5, 18, 1.4);
      horseRimLight.position.set(-2.2, 2.9, -2.4);
      horse.add(horseRimLight);

      horse.scale.setScalar(1.5);
      scene.add(horse);
    }

    // Sombra de contacto suave bajo los cascos del corcel sobre la llanura
    let horseShadow: THREE.Mesh | null = null;
    let horseShadowMat: THREE.MeshBasicMaterial | null = null;
    if (isCorcel) {
      horseShadowMat = track(
        new THREE.MeshBasicMaterial({
          map: contactShadowTexture,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        })
      );
      horseShadow = new THREE.Mesh(
        track(new THREE.PlaneGeometry(2.55, 1.25)),
        horseShadowMat
      );
      horseShadow.rotation.x = -Math.PI / 2;
      horseShadow.position.y = 0.03;
      scene.add(horseShadow);
    }

    // ---------- PHOENIX: ave hecha de fuego ----------
    const bird = new THREE.Group();
    const proceduralBirdBody = new THREE.Group();
    proceduralBirdBody.rotation.y = -Math.PI / 2;
    bird.add(proceduralBirdBody);
    const wingFlaps: THREE.Group[] = [];
    const tailFeathers: THREE.Mesh[] = [];
    let birdLight: THREE.PointLight | null = null;
    let birdGlowMat: THREE.SpriteMaterial | null = null;
    let emberGeoRef: THREE.BufferGeometry | null = null;
    if (!isCorcel) {
      const deep = new THREE.Color(0.55, 0.09, 0.02);
      const mid = new THREE.Color(1.0, 0.42, 0.08);
      const core = new THREE.Color(1.0, 0.86, 0.48);

      // Silueta del cuerpo (perfil de ave con cresta y pico)
      const bodyMask = track(
        makeMaskTexture(256, 160, (g, w, h) => {
          g.beginPath();
          g.moveTo(w * 0.16, h * 0.55);
          g.quadraticCurveTo(w * 0.3, h * 0.92, w * 0.62, h * 0.78);
          g.quadraticCurveTo(w * 0.5, h * 0.7, w * 0.3, h * 0.62);
          g.closePath();
          g.fill();
          g.beginPath();
          g.ellipse(w * 0.45, h * 0.55, w * 0.28, h * 0.26, -0.15, 0, Math.PI * 2);
          g.fill();
          g.beginPath();
          g.ellipse(w * 0.72, h * 0.34, w * 0.1, h * 0.13, 0.3, 0, Math.PI * 2);
          g.fill();
          g.beginPath();
          g.moveTo(w * 0.8, h * 0.28);
          g.lineTo(w * 0.94, h * 0.34);
          g.lineTo(w * 0.8, h * 0.4);
          g.closePath();
          g.fill();
          g.beginPath();
          g.moveTo(w * 0.68, h * 0.24);
          g.quadraticCurveTo(w * 0.6, h * 0.05, w * 0.5, h * 0.12);
          g.quadraticCurveTo(w * 0.62, h * 0.18, w * 0.64, h * 0.3);
          g.closePath();
          g.fill();
        })
      );

      // Silueta de ala con plumas recortadas en el borde de fuga
      const wingMask = track(
        makeMaskTexture(256, 128, (g, w, h) => {
          g.beginPath();
          g.moveTo(0, h * 0.45);
          g.quadraticCurveTo(w * 0.55, h * 0.02, w * 0.98, h * 0.22);
          const feathers = 5;
          for (let i = 0; i < feathers; i++) {
            const fx = w * (0.98 - (i / feathers) * 0.8);
            const nx = w * (0.98 - ((i + 1) / feathers) * 0.8);
            g.quadraticCurveTo(
              (fx + nx) / 2 + w * 0.03,
              h * (0.6 + i * 0.09),
              nx,
              h * (0.52 + i * 0.07)
            );
          }
          g.lineTo(0, h * 0.62);
          g.closePath();
          g.fill();
        })
      );

      // Cinta larga para las plumas de la cola
      const ribbonMask = track(
        makeMaskTexture(256, 64, (g, w, h) => {
          g.beginPath();
          g.moveTo(0, h * 0.2);
          g.quadraticCurveTo(w * 0.6, 0, w, h * 0.42);
          g.quadraticCurveTo(w * 0.6, h, 0, h * 0.8);
          g.closePath();
          g.fill();
        })
      );

      const bodyMat = makeFireMaterial(bodyMask, deep, mid, core, 1.1, 0.6);
      const wingMat = makeFireMaterial(wingMask, deep, mid, core, 1.5, 0.75, 0.08);
      const ribbonMat = makeFireMaterial(ribbonMask, deep, mid, core, 0.9, 0.7, 0.2);

      const bodyGeo = track(new THREE.PlaneGeometry(1.9, 1.2, 1, 1));
      for (const rotY of [0, Math.PI / 2]) {
        const b = new THREE.Mesh(bodyGeo, bodyMat);
        b.rotation.y = rotY;
        proceduralBirdBody.add(b);
      }

      const wingGeo = track(new THREE.PlaneGeometry(2.4, 1.15, 12, 3));
      wingGeo.translate(1.2, 0, 0);
      for (const side of [-1, 1]) {
        const flap = new THREE.Group();
        const yaw = new THREE.Group();
        yaw.rotation.y = (side * Math.PI) / 2;
        const mesh = new THREE.Mesh(wingGeo, wingMat);
        mesh.rotation.x = -Math.PI / 2;
        yaw.add(mesh);
        flap.add(yaw);
        flap.position.set(-0.1, 0.12, 0);
        proceduralBirdBody.add(flap);
        wingFlaps.push(flap);
      }

      const featherGeo = track(new THREE.PlaneGeometry(2.0, 0.3, 14, 1));
      featherGeo.translate(-1.0, 0, 0);
      for (let i = 0; i < 3; i++) {
        const feather = new THREE.Mesh(featherGeo, ribbonMat);
        feather.position.set(-0.75, -0.05, 0);
        feather.rotation.y = (i - 1) * 0.3;
        feather.rotation.z = -0.12 - i * 0.05;
        proceduralBirdBody.add(feather);
        tailFeathers.push(feather);
      }

      // Halo contenuto (1.85m) centrado en el torso para no intersectar nunca el suelo y=0
      birdGlowMat = track(
        new THREE.SpriteMaterial({
          map: glowTexture,
          color: 0xff8c3a,
          transparent: true,
          opacity: 0.22,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      const glow = new THREE.Sprite(birdGlowMat);
      glow.scale.setScalar(1.85);
      glow.position.set(0, 0.12, 0.08);
      bird.add(glow);

      // Iluminacion calida envolvente para definir pecho, cresta y plumaje igneo
      birdLight = new THREE.PointLight(0xff9442, 20, 34, 1.6);
      birdLight.position.set(0.9, 1.6, 1.8);
      bird.add(birdLight);
      const birdUnderLight = new THREE.PointLight(0xff521b, 13, 22, 1.6);
      birdUnderLight.position.set(-0.8, -1.1, 0.9);
      bird.add(birdUnderLight);
      scene.add(bird);

      // Rocas oscuras del páramo
      const N = 30;
      const rockGeo = track(new THREE.DodecahedronGeometry(0.8, 0));
      const rockMat = track(
        new THREE.MeshStandardMaterial({ color: 0x0f0805, roughness: 1 })
      );
      const rocks = new THREE.InstancedMesh(rockGeo, rockMat, N);
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      for (let i = 0; i < N; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 6 + Math.random() * 30;
        q.setFromEuler(new THREE.Euler(Math.random() * 3, Math.random() * 3, 0));
        const s = 0.5 + Math.random() * 1.8;
        m.compose(
          new THREE.Vector3(Math.cos(a) * r, 0.2, Math.sin(a) * r),
          q,
          new THREE.Vector3(s, s * 0.7, s)
        );
        rocks.setMatrixAt(i, m);
      }
      scene.add(rocks);

      // Brasas que ascienden por todo el páramo
      const EMBERS = isCoarse ? 120 : 220;
      const emberGeo = track(new THREE.BufferGeometry());
      const emberPositions = new Float32Array(EMBERS * 3);
      for (let i = 0; i < EMBERS; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * 30;
        emberPositions[i * 3] = Math.cos(a) * r;
        emberPositions[i * 3 + 1] = Math.random() * 8;
        emberPositions[i * 3 + 2] = Math.sin(a) * r;
      }
      emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPositions, 3));
      const emberMat = track(
        new THREE.PointsMaterial({
          map: glowTexture,
          color: 0xff6b35,
          size: 0.12,
          transparent: true,
          opacity: 0.7,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      scene.add(new THREE.Points(emberGeo, emberMat));
      emberGeoRef = emberGeo;
    }

    // ---------- Hitbox 3D, senal diegetica, relampagos/nova e interaccion ----------
    const creatureHitbox = new THREE.Mesh(
      track(new THREE.SphereGeometry(isCorcel ? 1.65 : 2.1, 10, 10)),
      track(
        new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      )
    );
    if (isCorcel) {
      creatureHitbox.position.set(0, 1.05, 0);
      horse.add(creatureHitbox);
    } else {
      creatureHitbox.position.set(0, 0.05, 0);
      bird.add(creatureHitbox);
    }

    // Anillo diegetico sutil para indicar interactividad sin tapar el modelo
    const creatureBeaconMat = track(
      new THREE.MeshBasicMaterial({
        color: isCorcel ? 0x38bdf8 : 0xf59e0b,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const creatureBeacon = new THREE.Mesh(
      track(new THREE.RingGeometry(isCorcel ? 1.15 : 1.35, isCorcel ? 1.25 : 1.46, 40)),
      creatureBeaconMat
    );
    creatureBeacon.rotation.x = -Math.PI / 2;
    if (isCorcel) {
      creatureBeacon.position.set(0, 0.05, 0);
      horse.add(creatureBeacon);
    } else {
      creatureBeacon.position.set(0, -0.35, 0);
      bird.add(creatureBeacon);
    }

    // Efectos especiales por acto: relampago lunar (Corcel) o nova + mira aerea (Phoenix)
    const BOLT_SEGS = 12;
    const boltPositions = new Float32Array((BOLT_SEGS + 1) * 3);
    const boltGeo = track(new THREE.BufferGeometry());
    boltGeo.setAttribute("position", new THREE.BufferAttribute(boltPositions, 3));
    const boltMat = track(
      new THREE.LineBasicMaterial({
        color: 0xbde6ff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const lightningBolt = new THREE.Line(boltGeo, boltMat);
    lightningBolt.visible = false;
    scene.add(lightningBolt);

    const strikeFlashLight = new THREE.PointLight(
      isCorcel ? 0x7dd3fc : 0xffb347,
      0,
      28,
      1.4
    );
    scene.add(strikeFlashLight);

    const shockwaveMat = track(
      new THREE.MeshBasicMaterial({
        color: isCorcel ? 0x38bdf8 : 0xffaa33,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const shockwaveRing = new THREE.Mesh(
      track(new THREE.RingGeometry(0.65, 0.92, 42)),
      shockwaveMat
    );
    shockwaveRing.rotation.x = -Math.PI / 2;
    shockwaveRing.visible = false;
    scene.add(shockwaveRing);

    const guideReticleMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const guideReticle = new THREE.Mesh(
      track(new THREE.RingGeometry(0.32, 0.4, 28)),
      guideReticleMat
    );
    guideReticle.rotation.x = -Math.PI / 2;
    guideReticle.visible = !isCorcel;
    scene.add(guideReticle);

    let boostAmount = 0;
    let musicBeatPulse = 0;
    let boltFlash = 0;
    let shockwaveLife = 0;
    let followCam = false;
    let guideFlight = !isCorcel;
    let hoveredCreature = false;
    const guideTarget = new THREE.Vector3(3.9, 3.6, 0);
    let guidePointerActive = false;

    const birdPos = new THREE.Vector3(3.9, 3.45, 0);
    const birdVel = new THREE.Vector3(0, 0, 1.5);
    const birdDesired = new THREE.Vector3();
    const camGoalPos = new THREE.Vector3();
    const camGoalTarget = new THREE.Vector3();
    const tailWorldTmp = new THREE.Vector3();
    const projTmp = new THREE.Vector3();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const skyPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -3.6);
    const hitPointTmp = new THREE.Vector3();

    const emitSfx = (kind: "thunder" | "phoenix") => {
      window.dispatchEvent(
        new CustomEvent("nolo:sfx", { detail: { variant, kind } })
      );
    };

    const emitFeedback = (label: string, lore?: string) => {
      window.dispatchEvent(
        new CustomEvent("nolo:interaction-feedback", {
          detail: { variant, label, lore },
        })
      );
    };

    const spawnLunarLightning = (x: number, z: number) => {
      const cx = THREE.MathUtils.clamp(x, -11, 11);
      const cz = THREE.MathUtils.clamp(z, -11, 11);
      const posAttr = boltGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i <= BOLT_SEGS; i++) {
        const f = i / BOLT_SEGS;
        const jitter = f > 0.05 && f < 0.95 ? (1 - Math.abs(f - 0.5) * 1.4) * 1.15 : 0;
        posAttr.setXYZ(
          i,
          cx + (Math.random() - 0.5) * jitter,
          (1 - f) * 18.5,
          cz + (Math.random() - 0.5) * jitter
        );
      }
      posAttr.needsUpdate = true;
      lightningBolt.visible = true;
      boltFlash = 1;

      strikeFlashLight.position.set(cx, 2.8, cz);
      shockwaveRing.position.set(cx, 0.06, cz);
      shockwaveRing.rotation.set(-Math.PI / 2, 0, 0);
      shockwaveRing.scale.setScalar(0.6);
      shockwaveRing.visible = true;
      shockwaveLife = 1;

      for (let k = 0; k < 28; k++) {
        emitTrail(
          cx + (Math.random() - 0.5) * 0.6,
          0.12 + Math.random() * 0.4,
          cz + (Math.random() - 0.5) * 0.6,
          (Math.random() - 0.5) * 2.4,
          0.6 + Math.random() * 1.6,
          (Math.random() - 0.5) * 2.4
        );
      }
      boostAmount = Math.max(boostAmount, 0.85);
      emitSfx("thunder");
      emitFeedback(
        "Relampago lunar · La llanura responde al pulso",
        "La descarga electrica corta la penumbra y aviva el galope del corcel."
      );
    };

    const triggerCreatureSurge = () => {
      boostAmount = 1;
      if (isCorcel) {
        const rearX = horse.position.x - Math.sin(horse.rotation.y) * 0.9;
        const rearZ = horse.position.z - Math.cos(horse.rotation.y) * 0.9;
        for (let k = 0; k < 34; k++) {
          emitTrail(
            rearX + (Math.random() - 0.5) * 0.9,
            0.08 + Math.random() * 0.25,
            rearZ + (Math.random() - 0.5) * 0.9,
            (Math.random() - 0.5) * 1.8,
            0.4 + Math.random() * 1.1,
            (Math.random() - 0.5) * 1.8
          );
        }
        emitSfx("thunder");
        emitFeedback(
          "Corcel espoleado · Galope bajo la tormenta lunar",
          "Pulsa sobre la llanura para invocar relampagos o activa Seguir Corcel."
        );
      } else {
        bird.updateMatrixWorld(true);
        tailWorldTmp.set(0, -0.05, -0.6).applyMatrix4(bird.matrixWorld);
        shockwaveRing.position.copy(bird.position);
        shockwaveRing.lookAt(camera.position);
        shockwaveRing.scale.setScalar(0.5);
        shockwaveRing.visible = true;
        shockwaveLife = 1;
        strikeFlashLight.position.copy(bird.position);
        boltFlash = 0.85;

        for (let k = 0; k < 64; k++) {
          const ang = (k / 64) * Math.PI * 2;
          const spd = 1.4 + Math.random() * 1.9;
          emitTrail(
            tailWorldTmp.x + (Math.random() - 0.5) * 0.9,
            tailWorldTmp.y + (Math.random() - 0.5) * 0.6,
            tailWorldTmp.z + (Math.random() - 0.5) * 0.9,
            Math.cos(ang) * spd,
            0.35 + Math.random() * 1.4,
            Math.sin(ang) * spd
          );
        }
        emitSfx("phoenix");
        emitFeedback(
          "Nova del Phoenix · Renacimiento en ceniza y oro",
          "Mueve el cursor por el cielo para guiar su vuelo y alabeo."
        );
      }
    };

    const onRitualAction = (ev: Event) => {
      const detail = (ev as CustomEvent<{ variant?: string }>).detail;
      if (detail?.variant === variant) triggerCreatureSurge();
    };
    const onCameraMode = (ev: Event) => {
      const detail = (ev as CustomEvent<{ variant?: string; mode?: string }>).detail;
      if (detail?.variant !== variant || !detail.mode) return;
      if (isCorcel) {
        followCam = detail.mode === "follow";
        controls.autoRotate = !followCam && !prefersReducedMotion;
        emitFeedback(
          followCam
            ? "Camara de seguimiento · Cabalgando junto al corcel"
            : "Vista libre sobre la llanura lunar"
        );
      } else {
        guideFlight = detail.mode === "guide";
        if (!guideFlight) guidePointerActive = false;
        emitFeedback(
          guideFlight
            ? "Vuelo dirigido activo · Mueve el puntero para guiar al Phoenix"
            : "Espiral libre · El Phoenix planea sobre las brasas"
        );
      }
    };
    const onMusicBeat = (ev: Event) => {
      const detail = (ev as CustomEvent<{ album?: string; isKick?: boolean; intensity?: number }>).detail;
      const match = detail?.album === variant;
      const strength = (match ? 1 : 0.45) * (detail?.intensity ?? 0.7);
      musicBeatPulse = Math.max(musicBeatPulse, strength);
      if (isCorcel && match && detail?.isKick) {
        const rearX = horse.position.x - Math.sin(horse.rotation.y) * 0.85;
        const rearZ = horse.position.z - Math.cos(horse.rotation.y) * 0.85;
        for (let k = 0; k < 8; k++) {
          emitTrail(rearX, 0.08, rearZ, (Math.random() - 0.5) * 1.2, 0.55, (Math.random() - 0.5) * 1.2);
        }
      }
    };
    window.addEventListener("nolo:ritual-action", onRitualAction);
    window.addEventListener("nolo:camera-mode", onCameraMode);
    window.addEventListener("nolo:music-beat", onMusicBeat);

    const onControlsStart = () => {
      controls.autoRotate = false;
      if (followCam) {
        followCam = false;
        window.dispatchEvent(
          new CustomEvent("nolo:camera-mode-sync", {
            detail: { variant, mode: "orbit" },
          })
        );
      }
    };
    controls.removeEventListener("start", stopAutoRotate);
    controls.addEventListener("start", onControlsStart);

    const raycaster = new THREE.Raycaster();
    let downPos: { x: number; y: number; t: number } | null = null;
    const getLocalNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const w = Math.max(rect.width, 1);
      const h = Math.max(rect.height, 1);
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      if (localX < 0 || localY < 0 || localX > w || localY > h) return null;
      return {
        localX,
        localY,
        w,
        h,
        ndc: new THREE.Vector2((localX / w) * 2 - 1, -(localY / h) * 2 + 1),
      };
    };

    const hitsCreature = (clientX: number, clientY: number): boolean => {
      const info = getLocalNdc(clientX, clientY);
      if (!info) return false;
      scene.updateMatrixWorld(true);
      raycaster.setFromCamera(info.ndc, camera);
      if (raycaster.intersectObject(creatureHitbox, false).length > 0) return true;

      creatureHitbox.getWorldPosition(projTmp).project(camera);
      if (projTmp.z < -1 || projTmp.z > 1) return false;
      const px = (projTmp.x * 0.5 + 0.5) * info.w;
      const py = (-projTmp.y * 0.5 + 0.5) * info.h;
      return Math.hypot(px - info.localX, py - info.localY) < 120;
    };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY, t: performance.now() };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!downPos) return;
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      const elapsed = performance.now() - downPos.t;
      downPos = null;
      if (moved > 16 || elapsed > 800) return;

      if (hitsCreature(e.clientX, e.clientY)) {
        controls.autoRotate = false;
        triggerCreatureSurge();
        return;
      }

      if (isCorcel) {
        const info = getLocalNdc(e.clientX, e.clientY);
        if (!info) return;
        raycaster.setFromCamera(info.ndc, camera);
        if (raycaster.ray.intersectPlane(groundPlane, hitPointTmp)) {
          if (Math.hypot(hitPointTmp.x, hitPointTmp.z) <= 15) {
            spawnLunarLightning(hitPointTmp.x, hitPointTmp.z);
          }
        }
      }
    };
    let lastHoverCheck = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 45) return;
      lastHoverCheck = now;
      hoveredCreature = hitsCreature(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hoveredCreature
        ? "pointer"
        : isCorcel
          ? "crosshair"
          : "";

      if (!isCorcel && guideFlight) {
        const info = getLocalNdc(e.clientX, e.clientY);
        if (info) {
          raycaster.setFromCamera(info.ndc, camera);
          if (raycaster.ray.intersectPlane(skyPlane, hitPointTmp)) {
            const r = Math.hypot(hitPointTmp.x, hitPointTmp.z);
            const maxR = 6.8;
            if (r > maxR) {
              hitPointTmp.x *= maxR / r;
              hitPointTmp.z *= maxR / r;
            }
            const altOffset = (info.ndc.y) * 1.25;
            guideTarget.set(
              hitPointTmp.x,
              THREE.MathUtils.clamp(3.65 + altOffset, 2.75, 5.45),
              hitPointTmp.z
            );
            guidePointerActive = true;
          }
        }
      }
    };
    const onPointerLeave = () => {
      hoveredCreature = false;
      guidePointerActive = false;
      renderer.domElement.style.cursor = "";
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);

    // ---------- Carga de modelos Meshy GLB con rig esqueletico ----------
    let disposed = false;
    let gltfRoot: THREE.Object3D | null = null;
    let gltfMixer: THREE.AnimationMixer | null = null;
    let gltfAction: THREE.AnimationAction | null = null;
    let gltfClipDuration = isCorcel ? 0.74 : 1.28;
    const abortController = new AbortController();

    (async () => {
      try {
        const res = await fetch("/models/manifest.json", {
          signal: abortController.signal,
          cache: "no-store",
        });
        if (!res.ok) return;
        const manifest = (await res.json()) as Record<string, string | null>;
        const modelUrl = manifest?.[variant];
        if (!modelUrl || disposed) return;

        const loader = new GLTFLoader();
        loader.load(
          modelUrl,
          (gltf) => {
            if (disposed) return;
            const root = gltf.scene;
            const tunePbrMat = (mat: THREE.Material) => {
              track(mat);
              if (mat instanceof THREE.MeshStandardMaterial) {
                if (isCorcel) {
                  mat.metalness = Math.min(mat.metalness ?? 0.12, 0.14);
                  mat.roughness = THREE.MathUtils.clamp(mat.roughness ?? 0.64, 0.5, 0.82);
                  mat.emissive = new THREE.Color(0x0c1730);
                  mat.emissiveIntensity = 0.2;
                } else {
                  mat.metalness = Math.min(mat.metalness ?? 0.18, 0.22);
                  mat.roughness = THREE.MathUtils.clamp(mat.roughness ?? 0.52, 0.38, 0.76);
                  mat.emissive = new THREE.Color(0x4a1604);
                  mat.emissiveIntensity = 0.42;
                }
                mat.needsUpdate = true;
              }
            };
            root.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.frustumCulled = false;
                if (child.geometry) track(child.geometry);
                if (Array.isArray(child.material)) {
                  child.material.forEach(tunePbrMat);
                } else if (child.material) {
                  tunePbrMat(child.material);
                }
              }
            });
            const box = new THREE.Box3().setFromObject(root);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);

            const targetSize = isCorcel ? 2.85 : 3.6;
            const maxDim = Math.max(size.x, size.y, size.z, 0.001);
            const scale = targetSize / maxDim;
            root.scale.multiplyScalar(scale);

            if (isCorcel) {
              root.position.set(
                -center.x * scale,
                -box.min.y * scale,
                -center.z * scale
              );
              root.rotation.y = 0;
              proceduralHorseBody.visible = false;
              horse.add(root);
            } else {
              root.position.set(
                -center.x * scale,
                -center.y * scale,
                -center.z * scale
              );
              root.rotation.y = 0;
              proceduralBirdBody.visible = false;
              bird.add(root);
            }
            gltfRoot = root;

            if (gltf.animations && gltf.animations.length > 0) {
              gltfMixer = new THREE.AnimationMixer(root);
              const clip = gltf.animations[0];
              gltfClipDuration = Math.max(clip.duration, 0.2);
              gltfAction = gltfMixer.clipAction(clip);
              gltfAction.play();
            }
          },
          undefined,
          () => {}
        );
      } catch {
        // Mantiene geometria procedural en ausencia de manifest o cancelacion
      }
    })();

    // ---------- Bucle ----------
    const clock = new THREE.Clock();
    let raf = 0;
    let running = false;
    let notifiedReady = false;
    let pathAngle = isCorcel ? 0.8 : 0.2;
    let bankRoll = -0.22;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      fireUniforms.uTime.value = t;

      boostAmount = Math.max(0, boostAmount - dt * 0.34);
      musicBeatPulse = Math.max(0, musicBeatPulse - dt * 2.6);
      boltFlash = Math.max(0, boltFlash - dt * 3.8);
      if (boltFlash <= 0.01) {
        lightningBolt.visible = false;
        boltMat.opacity = 0;
      } else {
        boltMat.opacity = boltFlash;
      }
      strikeFlashLight.intensity = boltFlash * boltFlash * 36;

      if (shockwaveLife > 0) {
        shockwaveLife = Math.max(0, shockwaveLife - dt * 1.45);
        const prog = 1 - shockwaveLife;
        shockwaveRing.scale.setScalar(0.55 + prog * (isCorcel ? 4.4 : 3.6));
        shockwaveMat.opacity = shockwaveLife * 0.65;
        if (shockwaveLife <= 0.01) shockwaveRing.visible = false;
      }

      const beaconPulse = 0.5 + 0.5 * Math.sin(t * 2.6);
      const targetBeaconOp = hoveredCreature
        ? 0.52
        : 0.08 + beaconPulse * 0.07 + musicBeatPulse * 0.14;
      creatureBeaconMat.opacity += (targetBeaconOp - creatureBeaconMat.opacity) * Math.min(1, dt * 8);

      if (gltfAction) {
        gltfAction.timeScale =
          1 + boostAmount * (isCorcel ? 0.58 : 0.72) + musicBeatPulse * 0.16;
      }
      gltfMixer?.update(dt);
      if (bloomPass) {
        bloomPass.strength =
          (isCorcel ? 0.36 : 0.42) + boostAmount * 0.24 + musicBeatPulse * 0.12 + boltFlash * 0.2;
      }

      if (isCorcel) {
        const radius = 5.15;
        const omega = 0.46 * (1 + boostAmount * 0.46 + musicBeatPulse * 0.14);
        pathAngle += dt * omega;

        const clipPhase = gltfAction
          ? (gltfAction.time % gltfClipDuration) / gltfClipDuration
          : (t * 1.35) % 1;
        const suspension = Math.max(0, Math.sin(clipPhase * Math.PI * 2 - 0.35));
        const bounce = suspension * (0.14 + boostAmount * 0.05);

        const posX = Math.cos(pathAngle) * radius;
        const posZ = Math.sin(pathAngle) * radius;
        const velX = -Math.sin(pathAngle);
        const velZ = Math.cos(pathAngle);

        horse.position.set(posX, bounce, posZ);
        horse.rotation.y = Math.atan2(velX, velZ);
        if (gltfRoot) {
          gltfRoot.rotation.z = -0.085 - boostAmount * 0.055;
        }

        // Camara cinematografica de seguimiento (Follow-Cam)
        if (followCam) {
          const radOutX = posX / radius;
          const radOutZ = posZ / radius;
          camGoalPos.set(
            posX + radOutX * 4.4 + velX * 1.6,
            2.35 + bounce * 0.4,
            posZ + radOutZ * 4.4 + velZ * 1.6
          );
          camGoalTarget.set(posX + velX * 0.6, 1.35, posZ + velZ * 0.6);
          camera.position.lerp(camGoalPos, Math.min(1, dt * 3.8));
          controls.target.lerp(camGoalTarget, Math.min(1, dt * 5.2));
        }

        if (horseShadow && horseShadowMat) {
          horseShadow.position.set(posX, 0.03, posZ);
          horseShadow.rotation.z = -horse.rotation.y + Math.PI / 2;
          const shadowScale = 1 - bounce * 0.65;
          horseShadow.scale.set(shadowScale, shadowScale, 1);
          horseShadowMat.opacity = 0.74 - bounce * 1.1;
        }

        if (proceduralHorseBody.visible) {
          const stride = t * 9 * (1 + boostAmount * 0.4);
          headGroup.rotation.z = Math.sin(stride * 0.5 + Math.PI) * 0.14;
          for (const leg of legs) {
            const ph = stride * 0.5 + leg.phase;
            leg.upper.rotation.z = Math.sin(ph) * (leg.front ? 0.7 : 0.8);
            const fold = Math.max(0, Math.sin(ph - 1.1));
            leg.lower.rotation.z = leg.front ? -fold * 1.15 : fold * 0.9 - 0.15;
          }
        }

        const hoofGroundContact = suspension < 0.32 ? 1.5 : 0.45;
        if (Math.random() < dt * (34 + boostAmount * 42) * hoofGroundContact) {
          const rearOffset = 0.65 + Math.random() * 0.55;
          const sideJitter = (Math.random() - 0.5) * 0.38;
          emitTrail(
            posX - velX * rearOffset + velZ * sideJitter,
            0.07,
            posZ - velZ * rearOffset - velX * sideJitter,
            -velX * (0.65 + boostAmount * 0.8),
            0.12,
            -velZ * (0.65 + boostAmount * 0.8)
          );
        }
      } else {
        // Vuelo horizontal: dirigido hacia cursor/dedo cuando esta activo o espiral elevada libre
        const omega = 0.38 * (1 + boostAmount * 0.52);
        pathAngle += dt * omega;
        const spiralRadius = 3.9 + Math.sin(t * 0.28) * 0.32;
        const spiralX = Math.cos(pathAngle) * spiralRadius;
        const spiralZ = Math.sin(pathAngle) * spiralRadius;
        const spiralY = 3.45 + Math.sin(pathAngle * 1.5) * 0.7 + boostAmount * 0.55;

        const targetX = guideFlight && guidePointerActive ? guideTarget.x : spiralX;
        const targetY =
          (guideFlight && guidePointerActive ? guideTarget.y : spiralY) +
          boostAmount * 0.55;
        const targetZ = guideFlight && guidePointerActive ? guideTarget.z : spiralZ;

        guideReticle.position.set(guideTarget.x, guideTarget.y - 0.25, guideTarget.z);
        const reticleOp = guideFlight && guidePointerActive ? 0.36 : 0;
        guideReticleMat.opacity += (reticleOp - guideReticleMat.opacity) * Math.min(1, dt * 8);

        birdDesired.set(targetX - birdPos.x, targetY - birdPos.y, targetZ - birdPos.z);
        const distToTarget = birdDesired.length();
        const cruiseSpeed = 2.55 * (1 + boostAmount * 0.65);
        if (distToTarget > 0.12) {
          birdDesired.normalize().multiplyScalar(
            Math.min(cruiseSpeed * 1.35, Math.max(1.5, distToTarget * 1.35))
          );
        } else {
          // Mantiene velocidad tangencial suave al rodear el punto guia
          birdDesired.set(-Math.sin(pathAngle) * 1.9, 0, Math.cos(pathAngle) * 1.9);
        }

        const prevYaw = Math.atan2(birdVel.x, birdVel.z);
        birdVel.lerp(birdDesired, Math.min(1, dt * 2.6));
        birdPos.addScaledVector(birdVel, dt);
        birdPos.y = THREE.MathUtils.clamp(birdPos.y, 2.7, 5.95);

        const horizSpeed = Math.max(Math.hypot(birdVel.x, birdVel.z), 0.001);
        const newYaw = Math.atan2(birdVel.x, birdVel.z);
        let turnDelta = ((newYaw - prevYaw + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (turnDelta < -Math.PI) turnDelta += Math.PI * 2;
        const desiredBank = THREE.MathUtils.clamp(-turnDelta * 26 - 0.12, -0.58, 0.58);
        bankRoll += (desiredBank - bankRoll) * Math.min(1, dt * 5.2);

        bird.position.copy(birdPos);
        bird.rotation.y = newYaw;
        bird.rotation.x = -Math.atan2(birdVel.y, horizSpeed) * 0.62;
        if (gltfRoot) {
          gltfRoot.rotation.z = bankRoll;
        }

        const flap = Math.sin(t * 4.8 * (1 + boostAmount * 0.4));
        if (proceduralBirdBody.visible) {
          wingFlaps[0].rotation.x = flap * 0.6;
          wingFlaps[1].rotation.x = -flap * 0.6;
          tailFeathers.forEach((feather, i) => {
            feather.rotation.z = -0.12 - i * 0.05 + Math.sin(t * 2.6 + i * 1.3) * 0.13;
          });
        }
        if (birdLight) {
          birdLight.intensity = 18 + flap * 3.5 + boostAmount * 12 + musicBeatPulse * 8;
        }
        if (birdGlowMat) {
          birdGlowMat.opacity = 0.2 + boostAmount * 0.14 + musicBeatPulse * 0.08;
        }

        bird.updateMatrixWorld(true);
        tailWorldTmp.set(0, -0.12, -1.28).applyMatrix4(bird.matrixWorld);
        const emitCount = Math.random() < dt * (75 + boostAmount * 65) ? 2 : 1;
        for (let c = 0; c < emitCount; c++) {
          if (Math.random() < dt * (62 + boostAmount * 55)) {
            emitTrail(
              tailWorldTmp.x,
              tailWorldTmp.y,
              tailWorldTmp.z,
              (-birdVel.x / horizSpeed) * (0.75 + boostAmount * 0.8),
              0.15 + Math.random() * 0.25,
              (-birdVel.z / horizSpeed) * (0.75 + boostAmount * 0.8)
            );
          }
        }

        if (emberGeoRef) {
          const ep = emberGeoRef.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < ep.count; i++) {
            let py = ep.getY(i) + dt * (0.28 + (i % 5) * 0.11) * (1 + boostAmount * 0.6);
            if (py > 8.5) py = 0;
            ep.setY(i, py);
          }
          ep.needsUpdate = true;
        }
      }

      controls.update();

      // Estela compartida
      for (let i = 0; i < TRAIL_N; i++) {
        if (trailLife[i] < 1.85) {
          trailLife[i] += dt;
          trailPositions[i * 3] += trailVel[i * 3] * dt;
          trailPositions[i * 3 + 1] += trailVel[i * 3 + 1] * dt;
          trailPositions[i * 3 + 2] += trailVel[i * 3 + 2] * dt;
        } else {
          trailPositions[i * 3 + 1] = -50;
        }
      }
      trailGeo.attributes.position.needsUpdate = true;

      if (composer) composer.render();
      else renderer.render(scene, camera);
      if (!notifiedReady) {
        notifiedReady = true;
        onReadyRef.current?.();
      }
    };

    const start = () => {
      if (!running) {
        running = true;
        clock.start();
        animate();
      }
    };
    const stop = () => {
      if (running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : stop()),
      { threshold: 0.05 }
    );
    observer.observe(container);
    const onVisibility = () => {
      if (document.hidden) stop();
      else if (container.getBoundingClientRect().top < window.innerHeight) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
      if (composer) composer.render();
      else renderer.render(scene, camera);
    });
    resizeObserver.observe(container);

    start();

    return () => {
      disposed = true;
      controlsSyncRef.current = null;
      abortController.abort();
      gltfMixer?.stopAllAction();
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("nolo:ritual-action", onRitualAction);
      window.removeEventListener("nolo:camera-mode", onCameraMode);
      window.removeEventListener("nolo:music-beat", onMusicBeat);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      controls.removeEventListener("start", onControlsStart);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      bloomPass?.dispose();
      composer?.dispose();
      renderer.dispose();
      container.removeChild(renderer.domElement);
    };
  }, [variant]);

  return <div ref={containerRef} className="absolute inset-0" />;
}
