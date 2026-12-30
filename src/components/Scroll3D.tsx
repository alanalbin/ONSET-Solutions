"use client";

import React, { useEffect, useRef } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Hairline brushed-titanium scroll progress indicator fixed along the navbar bottom edge.
 */
export function TopScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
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
 * Crisp word-by-word masked 3D editorial headline reveal.
 * Calm, smooth, zero overshoot or clipping.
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

  return (
    <span
      className={cn(
        "inline-flex flex-wrap gap-x-[0.25em] gap-y-[0.06em]",
        align === "center" ? "justify-center" : "justify-start",
        className
      )}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden pb-[0.08em]"
        >
          <motion.span
            initial={{ opacity: 0, y: "75%" }}
            {...(immediate
              ? { animate: { opacity: 1, y: "0%" } }
              : {
                  whileInView: { opacity: 1, y: "0%" },
                  viewport: { once: true, amount: "some" },
                })}
            transition={{
              duration: 0.58,
              delay: delay + idx * 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={cn("inline-block", wordClassName)}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/**
 * Stable, GPU-composited scroll-triggered 3D emergence block.
 * Settles smoothly once entered—never flickers or gets stuck invisible.
 */
export function Reveal3D({
  children,
  className,
  delay = 0,
  scale = 0.96,
  y = 22,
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
  return (
    <motion.div
      initial={{ opacity: 0, y, scale }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.58,
        delay: Math.min(delay, 0.2),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn("transform-gpu", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * True continuous scroll-progress-driven 3D Popup Frame.
 * Starts softly visible behind the visual plane, scales up, moves forward,
 * straightens from 3D tilt, and settles—zero pin spacers, zero blank screens!
 */
export function ScrollTiltFrame({
  children,
  className,
  rotateFrom = 11,
  scaleFrom = 0.9,
  yFrom = 38,
}: {
  children: React.ReactNode;
  className?: string;
  rotateFrom?: number;
  scaleFrom?: number;
  yFrom?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 0.42, 1], [rotateFrom, 0, -2]);
  const scale = useTransform(scrollYProgress, [0, 0.42, 1], [scaleFrom, 1, 0.985]);
  const y = useTransform(scrollYProgress, [0, 0.42, 1], [yFrom, 0, -10]);
  const opacity = useTransform(scrollYProgress, [0, 0.24, 1], [0.42, 1, 0.96]);

  return (
    <div ref={ref} style={{ perspective: 1400 }} className={cn(className)}>
      <motion.div
        style={{
          rotateX,
          scale,
          y,
          opacity,
          transformOrigin: "center bottom",
        }}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Lightweight subtle vertical float wrapper.
 */
export function DepthParallax({
  children,
  className,
  offsetY = 12,
}: {
  children: React.ReactNode;
  className?: string;
  offsetY?: number;
  rotateX?: number;
  scaleFrom?: number;
  scaleTo?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offsetY, -offsetY]);

  return (
    <motion.div ref={ref} style={{ y }} className={cn(className)}>
      {children}
    </motion.div>
  );
}

/**
 * Crisp damped spring 3D popup modal with Esc close and zero bounce wobble.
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
          style={{ perspective: 1400 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-2xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20, rotateX: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 32, mass: 0.8 }}
            onClick={(e) => e.stopPropagation()}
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
