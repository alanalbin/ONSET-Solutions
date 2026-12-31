"use client";

import React, { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Lenis + GSAP ScrollTrigger sync optimized for BOTH desktop wheel and mobile touch.
 * - `ignoreMobileResize: true` prevents iOS Safari / Android Chrome address bar jumps.
 * - `syncTouch: false` keeps native buttery momentum touch scroll while staying synced to ScrollTrigger.
 * - Refreshes measurements after fonts, window load, and width-only viewport changes.
 */
export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({
      ignoreMobileResize: true,
      autoRefreshEvents: "visibilitychange,DOMContentLoaded,load",
    });

    const isTouch = window.matchMedia("(pointer: coarse)").matches;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 1.2,
      prevent: (node) => Boolean(node.closest("[data-lenis-prevent]")),
    });

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);
    if (isTouch) {
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    const rafTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafTick);
    gsap.ticker.lagSmoothing(0);

    const onAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(
        'a[href^="#"]'
      ) as HTMLAnchorElement | null;
      if (!target) return;
      const hash = target.getAttribute("href");
      if (!hash || hash === "#") return;
      const el = document.querySelector(hash);
      if (el) {
        e.preventDefault();
        lenis.scrollTo(el as HTMLElement, { offset: -78, duration: 1.0 });
      }
    };
    document.addEventListener("click", onAnchorClick);

    // Refresh ScrollTrigger once fonts & images finish settling (only on width changes on resize)
    let lastWidth = window.innerWidth;
    let resizeTimer = 0;
    const onResize = () => {
      const nextWidth = window.innerWidth;
      if (Math.abs(nextWidth - lastWidth) < 2) return;
      lastWidth = nextWidth;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => ScrollTrigger.refresh(), 180);
    };
    window.addEventListener("resize", onResize, { passive: true });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh, { once: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh).catch(() => {});
    }
    const refreshTimer = window.setTimeout(refresh, 400);

    return () => {
      window.clearTimeout(refreshTimer);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", refresh);
      if (isTouch) {
        window.removeEventListener("scroll", onScroll);
      }
      document.removeEventListener("click", onAnchorClick);
      gsap.ticker.remove(rafTick);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
