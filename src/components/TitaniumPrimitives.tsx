"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Subtle spring-tracked magnetic button/anchor wrapper (Apple Pro micro-interaction).
 */
export function Magnetic({
  children,
  className,
  strength = 0.22,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * Math.min(strength, 0.16));
    y.set(dy * Math.min(strength, 0.16));
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Machined Dark Titanium 3D perspective card with subtle pointer-tracked specular reflection.
 */
export function TiltCard({
  children,
  className,
  onClick,
  maxTilt = 2.2,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const [hovered, setHovered] = useState(false);

  const safeTilt = Math.min(maxTilt, 2.4);
  const rotateX = useSpring(useTransform(my, [0, 1], [safeTilt, -safeTilt]), {
    stiffness: 200,
    damping: 28,
  });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-safeTilt, safeTilt]), {
    stiffness: 200,
    damping: 28,
  });

  const spotlight = useTransform(
    [mx, my],
    ([vx, vy]: number[]) =>
      `radial-gradient(420px circle at ${vx * 100}% ${vy * 100}%, var(--spotlight-color), transparent 62%)`
  );

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    setHovered(false);
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1100,
        transformStyle: "preserve-3d",
      }}
      className={cn(
        "titanium-panel titanium-panel-hover relative overflow-hidden",
        className
      )}
    >
      {/* Dynamic specular silver spotlight */}
      <motion.div
        aria-hidden="true"
        style={{ background: spotlight }}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.25 }}
        className="pointer-events-none absolute inset-0 z-10"
      />
      {children}
    </motion.div>
  );
}
