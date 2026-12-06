"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import type { HogueraGl } from "../gl/hoguera";

gsap.registerPlugin(ScrollTrigger);

/**
 * Motor cinetico v6 para NOLO CHAVES:
 * Lenis + ScrollTrigger + cintas con resorte + desfase tipografico (--v) +
 * cortes duros de la trilogia + cursor negativo + WebGL diferido (hoguera.ts).
 */
export function NoloMotor() {
  useEffect(() => {
    const root = document.documentElement;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: Array<() => void> = [];
    let gl: HogueraGl | null = null;

    if (reduced) {
      root.classList.remove("mov", "gl-on");
      root.classList.add("gl-off");
      return;
    }

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      wheelMultiplier: 1.05,
    });
    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    cleanups.push(() => {
      gsap.ticker.remove(tick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
    });

    const onAnchorClick = (e: Event) => {
      const a = e.currentTarget as HTMLAnchorElement;
      const id = a.getAttribute("href");
      if (!id || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: 0 });
    };
    const anchors = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    anchors.forEach((a) => a.addEventListener("click", onAnchorClick));
    cleanups.push(() => anchors.forEach((a) => a.removeEventListener("click", onAnchorClick)));

    const nav = document.querySelector<HTMLElement>(".n-nav");
    let navLastY = window.scrollY;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: () => {
          const y = window.scrollY;
          if (nav && y > 130 && y > navLastY + 4) nav.classList.add("is-away");
          else if (nav && (y < navLastY - 4 || y < 80)) nav.classList.remove("is-away");
          navLastY = y;
        },
      });

      const rows = gsap.utils.toArray<HTMLElement>("[data-tape]").map((el, i) => {
        const run = el.querySelector<HTMLElement>(".n-tape__run")!;
        const half = run ? run.scrollWidth / 2 : 0;
        return {
          run,
          dir: Number(el.dataset.tape || 1),
          half,
          x: 0,
          skew: 0,
          sv: 0,
          k: 210 + i * 55,
          base: 58 + i * 24,
        };
      });

      let lastY = window.scrollY;
      let vel = 0;
      let shown = 0;
      const loop = (_t: number, dms: number) => {
        const dt = Math.min(0.05, dms / 1000);
        const y = window.scrollY;
        const raw = Math.max(-1.6, Math.min(1.6, (y - lastY) / Math.max(dt, 0.001) / 2600));
        lastY = y;
        vel += (raw - vel) * (1 - Math.exp(-dt * 10));
        if (Math.abs(vel - shown) > 0.004) {
          shown = Math.abs(vel) < 0.004 ? 0 : vel;
          root.style.setProperty("--v", shown.toFixed(3));
        }
        for (const r of rows) {
          if (!r.run) continue;
          const target = vel * 15;
          r.sv += ((target - r.skew) * r.k - r.sv * 14) * dt;
          r.skew += r.sv * dt;
          r.x += r.dir * (r.base + Math.abs(vel) * 1400) * dt * (vel < -0.05 ? -1 : 1);
          if (r.half > 0) r.x = ((r.x % r.half) + r.half) % r.half;
          const scaleY = 1 + Math.min(0.32, Math.abs(r.skew) * 0.012);
          r.run.style.transform = `translate3d(${-r.x}px,0,0) skewX(${r.skew.toFixed(2)}deg) scaleY(${scaleY.toFixed(3)})`;
        }
      };
      gsap.ticker.add(loop);
      cleanups.push(() => gsap.ticker.remove(loop));

      gsap.utils.toArray<HTMLElement>("[data-hit]").forEach((el) => {
        const kids = el.dataset.hit === "self" ? [el] : Array.from(el.children);
        gsap.from(kids, {
          y: 44,
          opacity: 0,
          duration: 0.34,
          ease: "back.out(2.2)",
          stagger: 0.045,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>(".n-h2").forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 88%",
          once: true,
          onEnter: () => gl?.burst(0.8),
        });
      });

      const pin = document.querySelector<HTMLElement>(".n-cuts__pin");
      const cuts = gsap.utils.toArray<HTMLElement>(".n-cut");
      if (pin && cuts.length) {
        let state = Number(pin.dataset.state || 0);
        const setCut = (i: number) => {
          if (i === state) return;
          state = i;
          pin.dataset.state = String(i);
          cuts.forEach((c, k) => c.classList.toggle("is-on", k === i));
          window.dispatchEvent(new CustomEvent("nolo:cut-change", { detail: { index: i } }));
          pin.classList.remove("is-flash");
          void pin.offsetWidth;
          pin.classList.add("is-flash");
          gl?.burst(1.1);
          const word = cuts[i]?.querySelector(".n-cut__word");
          if (word) {
            gsap.fromTo(word, { scale: 1.2, xPercent: -3 }, { scale: 1, xPercent: 0, duration: 0.28, ease: "back.out(2.4)" });
          }
        };
        ScrollTrigger.create({
          trigger: ".n-cuts",
          start: "top top",
          end: "+=210%",
          pin,
          anticipatePin: 1,
          onUpdate: (s) => setCut(Math.min(cuts.length - 1, Math.floor(s.progress * cuts.length * 0.999))),
        });
      }

      gsap.fromTo(
        ".n-slash__blade",
        { xPercent: -102 },
        {
          xPercent: 0,
          ease: "none",
          scrollTrigger: { trigger: ".n-slash", start: "top 95%", end: "top 38%", scrub: 0.25 },
        }
      );
      gsap.to(".n-slash__txt", {
        xPercent: -28,
        ease: "none",
        scrollTrigger: { trigger: ".n-slash", start: "top bottom", end: "bottom top", scrub: true },
      });

      gsap.utils.toArray<HTMLElement>(".n-wall__pics .n-pic").forEach((el, i) => {
        gsap.fromTo(
          el,
          { yPercent: 8 + i * 4 },
          {
            yPercent: -6 - i * 3,
            ease: "none",
            scrollTrigger: { trigger: ".n-wall__pics", start: "top bottom", end: "bottom top", scrub: true },
          }
        );
      });

      gsap.to(".n-hero__pic", {
        yPercent: -22,
        ease: "none",
        scrollTrigger: { trigger: ".n-hero", start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(".n-mega", {
        yPercent: 14,
        ease: "none",
        scrollTrigger: { trigger: ".n-hero", start: "top top", end: "bottom top", scrub: true },
      });

      gsap.fromTo(
        ".n-foot__name span",
        { xPercent: 8 },
        {
          xPercent: 0,
          ease: "none",
          scrollTrigger: { trigger: ".n-foot", start: "top bottom", end: "bottom bottom", scrub: true },
        }
      );
    });
    cleanups.push(() => ctx.revert());

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    cleanups.push(() => window.removeEventListener("load", refresh));

    if (fine) {
      const cur = document.createElement("i");
      cur.className = "n-cur";
      cur.setAttribute("aria-hidden", "true");
      cur.appendChild(document.createElement("b"));
      document.body.append(cur);
      let x = window.innerWidth / 2;
      let y = window.innerHeight / 2;
      let ax = x;
      let ay = y;
      let on = false;
      let raf = 0;
      const move = (e: PointerEvent) => {
        x = e.clientX;
        y = e.clientY;
        if (!on) {
          on = true;
          ax = x;
          ay = y;
          cur.classList.add("is-on");
        }
        const hit = (e.target as Element | null)?.closest?.("a, button, .n-row, .n-pic");
        cur.classList.toggle("is-hot", !!hit);
      };
      const down = () => {
        cur.classList.remove("is-pop");
        void cur.offsetWidth;
        cur.classList.add("is-pop");
      };
      const loop = () => {
        const dx = x - ax;
        const dy = y - ay;
        ax += dx * 0.3;
        ay += dy * 0.3;
        const sp = Math.min(1.0, Math.hypot(dx, dy) / 90);
        cur.style.transform = `translate3d(${ax}px,${ay}px,0) rotate(${Math.atan2(dy, dx)}rad) scale(${1 + sp},${1 - sp * 0.35})`;
        raf = requestAnimationFrame(loop);
      };
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerdown", down, { passive: true });
      raf = requestAnimationFrame(loop);
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerdown", down);
        cur.remove();
      });
    }

    let dead = false;
    const fail = () => {
      root.classList.remove("gl-on");
      root.classList.add("gl-off");
      document.querySelectorAll("img.is-gl").forEach((img) => img.classList.remove("is-gl"));
      gl?.destroy();
      gl = null;
    };

    const boot = async () => {
      const host = document.querySelector<HTMLElement>(".n-gl");
      if (dead || !host) return;
      try {
        const { createHoguera } = await import("../gl/hoguera");
        if (dead) return;
        const made = await createHoguera({
          host,
          field: document.querySelector<HTMLElement>("[data-field]"),
          bars: document.querySelector<HTMLElement>("[data-bars]"),
          images: Array.from(document.querySelectorAll<HTMLImageElement>("img[data-gl]")),
          rituals: Array.from(document.querySelectorAll<HTMLElement>("#fogata-ritual, #corcel-ritual, #phoenix-ritual")),
          finePointer: fine,
          onLost: fail,
          onPhoto: (img) => img.classList.add("is-gl"),
        });
        if (dead) {
          made.destroy();
          return;
        }
        gl = made;
        root.classList.add("gl-on");
      } catch {
        fail();
      }
    };

    const idle = (fn: () => void) => {
      const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o: { timeout: number }) => number })
        .requestIdleCallback;
      if (ric) ric(fn, { timeout: 1400 });
      else window.setTimeout(fn, 250);
    };
    const start = () => idle(boot);
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      dead = true;
      window.removeEventListener("load", start);
      gl?.destroy();
      cleanups.forEach((f) => f());
    };
  }, []);

  return null;
}
