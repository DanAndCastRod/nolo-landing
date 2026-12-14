"use client";

import { useEffect } from "react";
import Lenis from "lenis";

declare global {
  interface Window {
    __noloModalOpen?: boolean;
  }
}

export default function CodiceMotor() {
  useEffect(() => {
    const root = document.documentElement;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      root.classList.remove("mov", "gl-on");
      root.classList.add("gl-off");
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    let raf = 0;
    const rafLoop = (time: number) => {
      if (!window.__noloModalOpen) {
        lenis.raf(time);
      }
      raf = requestAnimationFrame(rafLoop);
    };
    raf = requestAnimationFrame(rafLoop);

    const onAnchorClick = (e: Event) => {
      const targetEl = e.currentTarget as HTMLAnchorElement;
      const id = targetEl.getAttribute("href");
      if (!id || !id.startsWith("#") || id.length < 2) return;
      const target = document.querySelector<HTMLElement>(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -64 });
    };

    const anchors = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    anchors.forEach((a) => a.addEventListener("click", onAnchorClick));

    let dead = false;
    let gl: Awaited<ReturnType<typeof import("../gl/brasas").createBrasas>> | null = null;
    let idleId = 0;
    let timerId = 0;

    const fail = () => {
      root.classList.remove("gl-on");
      root.classList.add("gl-off");
      gl?.destroy();
      gl = null;
    };

    const updateChapter = () => {
      if (!gl) return;
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
      const mid = window.innerHeight * 0.45;
      let chosen = sections[0];
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) {
          chosen = s;
          break;
        }
      }
      if (chosen) {
        const ch = Number(chosen.dataset.chapter || 0);
        const paper = Number(chosen.dataset.paper || 0);
        gl.setChapter(ch, paper);
      }
    };

    const onBeat = () => gl?.pulse(0.9);
    const onModalChange = (e: Event) => {
      const open = Boolean((e as CustomEvent<{ open: boolean }>).detail?.open);
      window.__noloModalOpen = open;
      if (open) {
        lenis.stop();
        gl?.setPaused(true);
      } else {
        lenis.start();
        gl?.setPaused(false);
      }
    };

    window.addEventListener("scroll", updateChapter, { passive: true });
    window.addEventListener("nolo:music-beat", onBeat);
    window.addEventListener("nolo:ritual-modal", onModalChange);

    const boot = async () => {
      const host = document.querySelector<HTMLElement>(".c-gl");
      if (!host || dead) return;
      try {
        const { createBrasas } = await import("../gl/brasas");
        if (dead) return;
        gl = await createBrasas({ host, finePointer: fine, onLost: fail });
        if (dead) {
          gl.destroy();
          gl = null;
          return;
        }
        root.classList.add("gl-on");
        updateChapter();
        if (window.__noloModalOpen) gl.setPaused(true);
      } catch {
        fail();
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === "function") {
      idleId = win.requestIdleCallback(() => void boot(), { timeout: 1100 });
    } else {
      timerId = window.setTimeout(() => void boot(), 160);
    }

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      if (idleId && typeof win.cancelIdleCallback === "function") win.cancelIdleCallback(idleId);
      if (timerId) window.clearTimeout(timerId);
      window.removeEventListener("scroll", updateChapter);
      window.removeEventListener("nolo:music-beat", onBeat);
      window.removeEventListener("nolo:ritual-modal", onModalChange);
      anchors.forEach((a) => a.removeEventListener("click", onAnchorClick));
      lenis.destroy();
      gl?.destroy();
      gl = null;
    };
  }, []);

  return <div className="c-gl" aria-hidden="true" />;
}
