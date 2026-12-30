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
 * Bidirectional GSAP ScrollTrigger 3D popup wrapper.
 * Scrolls DOWN -> rises from below, pops forward along Z-axis, scales 0.78 -> 1, straightens rotation.
 * Scrolls UP   -> smoothly reverses back into depth, shrinks, tilts softly.
 * Never gets stuck invisible because start opacity is 0.22 and scrub tracks exact scroll position.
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

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          y,
          z,
          scale: Math.max(0.68, Math.min(scale, 0.92)),
          rotateX,
          rotateY,
          opacity: 0.22,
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
            end: "top 52%",
            scrub: 0.72,
            invalidateOnRefresh: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [rotateX, rotateY, scale, y, z]);

  return (
    <div ref={ref} className={cn("transform-gpu will-change-transform", className)}>
      {children}
    </div>
  );
}

/**
 * Bidirectional 3D Tilt/Unfold Stage wrapper (used for Hero Ecosystem, Services chapters,
 * Industries spotlight, Projects showcase, and Contact panel).
 * Plays forward scrolling down AND smoothly retreats scrolling back up.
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

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          y: yFrom,
          z: -120,
          scale: Math.max(0.68, Math.min(scaleFrom, 0.92)),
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
            end: "top 44%",
            scrub: 0.78,
            invalidateOnRefresh: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [rotateFrom, scaleFrom, yFrom]);

  return (
    <div ref={ref} className={cn("transform-gpu will-change-transform", className)}>
      {children}
    </div>
  );
}

/**
 * Word-by-word 3D perspective editorial headline reveal.
 * Hero uses `immediate`; below-fold headings use bidirectional GSAP ScrollTrigger scrub.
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

    const ctx = gsap.context(() => {
      const spans = el.querySelectorAll<HTMLElement>("[data-word-3d]");
      gsap.fromTo(
        spans,
        {
          yPercent: 72,
          rotateX: 34,
          scale: 0.88,
          opacity: 0.18,
          transformPerspective: 1000,
          transformOrigin: "center bottom",
        },
        {
          yPercent: 0,
          rotateX: 0,
          scale: 1,
          opacity: 1,
          stagger: 0.06,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 96%",
            end: "top 58%",
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [immediate, text]);

  return (
    <span
      ref={containerRef}
      className={cn(
        "inline-flex flex-wrap gap-x-[0.25em] gap-y-[0.06em]",
        align === "center" ? "justify-center" : "justify-start",
        className
      )}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden pb-[0.08em] [perspective:900px]"
        >
          {immediate ? (
            <motion.span
              initial={{ opacity: 0, y: "85%", rotateX: 36, scale: 0.9 }}
              animate={{ opacity: 1, y: "0%", rotateX: 0, scale: 1 }}
              transition={{
                duration: 0.72,
                delay: delay + idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ transformOrigin: "center bottom" }}
              className={cn("inline-block will-change-transform", wordClassName)}
            >
              {word}
            </motion.span>
          ) : (
            <span
              data-word-3d
              className={cn("inline-block will-change-transform", wordClassName)}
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
 * Bidirectional 3D image zoom-out wrapper: images emerge from deep perspective into final frame.
 */
export function DepthParallax({
  children,
  className,
  offsetY = 26,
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

    const ctx = gsap.context(() => {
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
            scrub: 0.6,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [offsetY]);

  return (
    <div ref={ref} className={cn("will-change-transform", className)}>
      {children}
    </div>
  );
}

/**
 * Crisp damped spring 3D popup modal with Esc close and Lenis scroll lock attribute.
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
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
          style={{ perspective: 1400 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-2xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 28, rotateX: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18, rotateX: -8 }}
            transition={{ type: "spring", stiffness: 280, damping: 28, mass: 0.85 }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            className={cn(
              "titanium-panel relative max-h-[90vh] w-full overflow-y-auto rounded-[32px] shadow-[0_60px_140px_-24px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.22)]",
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
