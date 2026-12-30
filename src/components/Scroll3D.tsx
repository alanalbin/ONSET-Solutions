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
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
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
 * Word-by-word 3D perspective editorial headline reveal.
 * Words emerge individually out of a clean masked horizon with rotateX & subtle Z-pop.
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
          className="inline-block overflow-hidden pb-[0.08em] [perspective:900px]"
        >
          <motion.span
            initial={{
              opacity: 0,
              y: "105%",
              rotateX: 46,
              scale: 0.92,
            }}
            {...(immediate
              ? {
                  animate: {
                    opacity: 1,
                    y: "0%",
                    rotateX: 0,
                    scale: 1,
                  },
                }
              : {
                  whileInView: {
                    opacity: 1,
                    y: "0%",
                    rotateX: 0,
                    scale: 1,
                  },
                  viewport: { once: true, amount: "some" },
                })}
            transition={{
              duration: 0.76,
              delay: delay + idx * 0.055,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{ transformOrigin: "center bottom" }}
            className={cn("inline-block will-change-transform", wordClassName)}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/**
 * Reliable, GPU-accelerated 3D Scroll Popup Reveal block.
 * Elements rise from below at smaller scale with subtle 3D rotation and settle smoothly.
 */
export function Reveal3D({
  children,
  className,
  delay = 0,
  rotateX = 14,
  rotateY = 0,
  scale = 0.9,
  y = 44,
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
      initial={{
        opacity: 0,
        y,
        scale,
        rotateX,
        rotateY,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
        rotateX: 0,
        rotateY: 0,
      }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.82,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{ transformPerspective: 1300, transformOrigin: "center bottom" }}
      className={cn("transform-gpu", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Continuous scroll-linked 3D depth frame (NO pin spacers, zero black-screen bugs).
 * Smoothly zooms, rotates, and elevates content toward the viewer as it moves across viewport.
 */
export function ScrollTiltFrame({
  children,
  className,
  rotateFrom = 9,
  scaleFrom = 0.92,
  yFrom = 28,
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
    offset: ["start end", "center center"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.4,
  });

  const rotateX = useTransform(smooth, [0, 1], [rotateFrom, 0]);
  const scale = useTransform(smooth, [0, 1], [scaleFrom, 1]);
  const y = useTransform(smooth, [0, 1], [yFrom, 0]);

  return (
    <div ref={ref} style={{ perspective: 1350 }} className={cn(className)}>
      <motion.div
        style={{
          rotateX,
          scale,
          y,
          transformStyle: "preserve-3d",
          transformOrigin: "center top",
        }}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked vertical floating layer for depth numbers / decorative elements.
 */
export function DepthParallax({
  children,
  className,
  offsetY = 30,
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
    <motion.div ref={ref} style={{ y }} className={cn("will-change-transform", className)}>
      {children}
    </motion.div>
  );
}

/**
 * Shared 3D Pop-Out Glass Modal Panel with spring unfolding rotation, ambient shadow, and Esc close.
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
          transition={{ duration: 0.22 }}
          onClick={onClose}
          style={{ perspective: 1400 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-2xl"
        >
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.86,
              rotateX: 16,
              y: 40,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              rotateX: 0,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: 0.92,
              rotateX: -10,
              y: 20,
            }}
            transition={{
              type: "spring",
              stiffness: 230,
              damping: 25,
              mass: 0.85,
            }}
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
