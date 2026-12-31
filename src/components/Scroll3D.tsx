"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

let stReady = false;
function ensureScrollTrigger() {
  if (typeof window !== "undefined" && !stReady) {
    gsap.registerPlugin(ScrollTrigger);
    stReady = true;
  }
}

function reducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Hairline brushed-titanium scroll progress indicator fixed along the navbar bottom edge.
 */
export function TopScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.002,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1.5px] bg-gradient-to-r from-[#52525b] via-[#d4d4d8] to-[#ffffff]"
    />
  );
}

/**
 * Responsive bidirectional GSAP ScrollTrigger 3D popup wrapper.
 * Adapts perspective, translateZ, rotateX/Y, and trigger offsets for mobile viewports
 * while preserving the COMPLETE 3D pop-out and reverse-on-scroll-up experience on every device.
 */
export function Reveal3D({
  children,
  className,
  rotateX = 15,
  rotateY = 0,
  scale = 0.8,
  y = 58,
  z = -110,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  rotateX?: number;
  rotateY?: number;
  scale?: number;
  y?: number;
  z?: number;
  scrub?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    ensureScrollTrigger();

    const mm = gsap.matchMedia();

    // Desktop (>= 768px): full cinematic 3D popup parameters
    mm.add("(min-width: 768px)", () => {
      gsap.fromTo(
        el,
        {
          y,
          z,
          scale: Math.max(0.7, Math.min(scale, 0.92)),
          rotateX,
          rotateY,
          opacity: 0.24,
          transformPerspective: 1300,
          transformOrigin: "center bottom",
        },
        {
          y: 0,
          z: 0,
          scale: 1,
          rotateX: 0,
          rotateY: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 98%",
            end: "top 54%",
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    // Mobile (< 768px): real 3D popup (rotateX, rotateY, translateZ, scale, reverse scrub)
    // tuned to stay inside narrow 320px–430px viewports with zero clipping or off-screen drift
    mm.add("(max-width: 767px)", () => {
      gsap.fromTo(
        el,
        {
          y: Math.min(y, 38),
          z: Math.max(z, -65),
          scale: Math.max(0.84, Math.min(scale + 0.08, 0.94)),
          rotateX: Math.min(rotateX, 11),
          rotateY: rotateY * 0.45,
          opacity: 0.34,
          transformPerspective: 920,
          transformOrigin: "center bottom",
        },
        {
          y: 0,
          z: 0,
          scale: 1,
          rotateX: 0,
          rotateY: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 97%",
            end: "top 66%",
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, [rotateX, rotateY, scale, y, z]);

  return (
    <div
      ref={ref}
      className={cn("min-w-0 max-w-full transform-gpu will-change-transform", className)}
    >
      {children}
    </div>
  );
}

/**
 * Responsive bidirectional 3D Tilt/Unfold Stage wrapper.
 * Plays forward scrolling down AND smoothly retreats scrolling back up on both mobile & desktop.
 */
export function ScrollTiltFrame({
  children,
  className,
  rotateFrom = 14,
  scaleFrom = 0.78,
  yFrom = 64,
}: {
  children: React.ReactNode;
  className?: string;
  rotateFrom?: number;
  scaleFrom?: number;
  yFrom?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    ensureScrollTrigger();

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      gsap.fromTo(
        el,
        {
          y: yFrom,
          z: -120,
          scale: Math.max(0.7, Math.min(scaleFrom, 0.92)),
          rotateX: rotateFrom,
          opacity: 0.28,
          transformPerspective: 1400,
          transformOrigin: "center top",
        },
        {
          y: 0,
          z: 0,
          scale: 1,
          rotateX: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 97%",
            end: "top 46%",
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    mm.add("(max-width: 767px)", () => {
      gsap.fromTo(
        el,
        {
          y: Math.min(yFrom, 36),
          z: -60,
          scale: Math.max(0.86, Math.min(scaleFrom + 0.08, 0.94)),
          rotateX: Math.min(rotateFrom, 10),
          opacity: 0.36,
          transformPerspective: 960,
          transformOrigin: "center top",
        },
        {
          y: 0,
          z: 0,
          scale: 1,
          rotateX: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 97%",
            end: "top 64%",
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, [rotateFrom, scaleFrom, yFrom]);

  return (
    <div
      ref={ref}
      className={cn("min-w-0 max-w-full transform-gpu will-change-transform", className)}
    >
      {children}
    </div>
  );
}

/**
 * Word-by-word 3D perspective editorial headline reveal.
 * Safely wraps long words on 320px–430px screens and scrubs bidirectionally below fold.
 */
export function WordReveal3D({
  text,
  className,
  wordClassName,
  align = "center",
  delay = 0,
  immediate = false,
}: {
  text: string;
  className?: string;
  wordClassName?: string;
  align?: "left" | "center";
  delay?: number;
  immediate?: boolean;
}) {
  const words = text.split(" ").filter(Boolean);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (immediate) return;
    const el = containerRef.current;
    if (!el || reducedMotion()) return;
    ensureScrollTrigger();

    const mm = gsap.matchMedia();

    const setup = (mobile: boolean) => {
      const spans = el.querySelectorAll<HTMLElement>("[data-word-3d]");
      gsap.fromTo(
        spans,
        {
          yPercent: mobile ? 55 : 72,
          rotateX: mobile ? 22 : 34,
          scale: mobile ? 0.92 : 0.88,
          opacity: 0.24,
          transformPerspective: mobile ? 760 : 1000,
          transformOrigin: "center bottom",
        },
        {
          yPercent: 0,
          rotateX: 0,
          scale: 1,
          opacity: 1,
          stagger: mobile ? 0.04 : 0.06,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: mobile ? "top 97%" : "top 96%",
            end: mobile ? "top 68%" : "top 58%",
            scrub: mobile ? 0.4 : 0.6,
            invalidateOnRefresh: true,
          },
        }
      );
    };

    mm.add("(min-width: 768px)", () => setup(false));
    mm.add("(max-width: 767px)", () => setup(true));

    return () => mm.revert();
  }, [immediate, text]);

  return (
    <span
      ref={containerRef}
      className={cn(
        "inline-flex max-w-full flex-wrap gap-x-[0.24em] gap-y-[0.06em]",
        align === "center" ? "justify-center" : "justify-start",
        className
      )}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block max-w-full overflow-hidden pb-[0.08em] [perspective:900px]"
        >
          {immediate ? (
            <motion.span
              initial={{ opacity: 0, y: "80%", rotateX: 32, scale: 0.92 }}
              animate={{ opacity: 1, y: "0%", rotateX: 0, scale: 1 }}
              transition={{
                duration: 0.68,
                delay: delay + idx * 0.045,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ transformOrigin: "center bottom" }}
              className={cn("inline-block max-w-full break-words will-change-transform", wordClassName)}
            >
              {word}
            </motion.span>
          ) : (
            <span
              data-word-3d
              className={cn("inline-block max-w-full break-words will-change-transform", wordClassName)}
            >
              {word}
            </span>
          )}
        </span>
      ))}
    </span>
  );
}

/**
 * Bidirectional vertical parallax float wrapper.
 */
export function DepthParallax({
  children,
  className,
  offsetY = 20,
}: {
  children: React.ReactNode;
  className?: string;
  offsetY?: number;
  rotateX?: number;
  scaleFrom?: number;
  scaleTo?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    ensureScrollTrigger();

    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      gsap.fromTo(
        el,
        { y: offsetY },
        {
          y: -offsetY,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.55,
          },
        }
      );
    });
    mm.add("(max-width: 767px)", () => {
      gsap.fromTo(
        el,
        { y: offsetY * 0.5 },
        {
          y: -offsetY * 0.5,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.4,
          },
        }
      );
    });

    return () => mm.revert();
  }, [offsetY]);

  return (
    <div ref={ref} className={cn("will-change-transform", className)}>
      {children}
    </div>
  );
}

/**
 * Crisp damped spring 3D popup modal with mobile-safe viewport margins, Esc close, and Lenis lock.
 */
export function Popup3DPanel({
  open,
  onClose,
  children,
  maxWidthClass = "max-w-2xl",
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          data-lenis-prevent
          style={{ perspective: 1200 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-2xl sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 24, rotateX: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16, rotateX: -8 }}
            transition={{ type: "spring", stiffness: 280, damping: 28, mass: 0.85 }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            className={cn(
              "titanium-panel relative max-h-[88dvh] w-full overflow-y-auto overscroll-contain rounded-[24px] shadow-[0_60px_140px_-24px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.22)] sm:max-h-[90vh] sm:rounded-[32px]",
              maxWidthClass
            )}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
