"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useInView } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { EcosystemVisual } from "@/components/EcosystemVisual";
import { Magnetic } from "@/components/TitaniumPrimitives";
import { Reveal3D, ScrollTiltFrame, WordReveal3D } from "@/components/Scroll3D";
import type { SiteContent, StatCounter } from "@/types";

// Load real React Three Fiber + Drei obsidian monolith sculpture exclusively on the client
const ObsidianHeroR3F = dynamic(
  () => import("@/components/ObsidianHeroR3F").then((m) => m.ObsidianHeroR3F),
  { ssr: false }
);

function AnimatedCounter({ stat }: { stat: StatCounter }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const isFloat = !Number.isInteger(stat.value);
    const duration = 1200;
    const start = performance.now();

    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = stat.value * eased;
      setDisplay(isFloat ? Number(val.toFixed(1)) : Math.round(val));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, stat.value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {stat.suffix}
    </span>
  );
}

export function HeroSection({ content }: { content: SiteContent }) {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Smooth scroll-linked recession + blur on the monumental headline
      if (headlineRef.current && sectionRef.current) {
        gsap.to(headlineRef.current, {
          y: -52,
          scale: 0.95,
          opacity: 0.32,
          rotateX: 8,
          transformPerspective: 1200,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "55% top",
            scrub: 0.8,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="band-obsidian relative overflow-x-clip pt-36 pb-20 sm:pt-44 sm:pb-28"
    >
      {/* Subtle overhead ambient fade instead of harsh top border */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[540px] w-[900px] -translate-x-1/2 rounded-full bg-white/[0.05] blur-[130px] dark:bg-white/[0.06]" />
      <div className="bg-titanium-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_65%_55%_at_50%_18%,black,transparent_80%)]" />

      {/* Full-bleed edge-to-edge 3D canvas (ZERO box clipping / display border!) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[105vh] max-h-[1100px] min-h-[680px] opacity-40 [mask-image:linear-gradient(to_bottom,black_55%,transparent_96%)] dark:opacity-55">
        <ObsidianHeroR3F className="h-full w-full" />
      </div>

      {/* Subtle center radial veil so hero typography stays razor-legible over chrome arcs */}
      <div className="pointer-events-none absolute inset-x-0 top-24 h-[520px] bg-[radial-gradient(ellipse_48%_50%_at_50%_45%,rgba(245,245,247,0.68)_0%,transparent_75%)] dark:bg-[radial-gradient(ellipse_48%_50%_at_50%_45%,rgba(3,3,4,0.72)_0%,transparent_75%)]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered monumental keynote typography emerging in 3D */}
        <div ref={headlineRef} className="preserve-3d mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-black/[0.03] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#515154] backdrop-blur-md dark:border-white/14 dark:bg-black/40 dark:text-[#d1d1d6]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#1d1d1f] dark:bg-[#f5f5f7]" />
            {content.heroBadge}
          </motion.div>

          <h1 className="mt-7 text-[clamp(2.65rem,6.8vw,5.65rem)] font-semibold leading-[0.98] tracking-[-0.048em]">
            <WordReveal3D
              text={content.heroHeadline}
              wordClassName="titanium-text"
              immediate
              delay={0.12}
            />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 22, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#515154] sm:text-lg dark:text-[#b5b5bc]"
          >
            {content.heroSubheading}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row"
          >
            <Magnetic>
              <a
                href="#services"
                className="btn-titanium group inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold tracking-[-0.01em]"
              >
                {content.primaryCtaLabel}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#contact"
                className="btn-graphite inline-flex items-center justify-center rounded-full px-8 py-3.5 text-sm font-semibold tracking-[-0.01em]"
              >
                {content.secondaryCtaLabel}
              </a>
            </Magnetic>
          </motion.div>
        </div>

        {/* Scroll-driven 3D Ecosystem Hardware Stage (unfolds toward camera on scroll) */}
        <div className="mt-20 sm:mt-28">
          <ScrollTiltFrame rotateFrom={12} scaleFrom={0.9} yFrom={36}>
            <EcosystemVisual />
          </ScrollTiltFrame>
        </div>

        {/* Staggered 3D Metric Strip */}
        <Reveal3D rotateX={14} y={40} z={-60} scale={0.95} className="mt-16 sm:mt-20">
          <div className="mx-auto grid max-w-5xl grid-cols-2 divide-y divide-black/[0.08] border-y border-black/[0.08] lg:grid-cols-4 lg:divide-x lg:divide-y-0 dark:divide-white/[0.09] dark:border-white/[0.09]">
            {content.stats.map((stat) => (
              <div key={stat.id} className="px-6 py-8 text-center">
                <p className="titanium-text text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                  <AnimatedCounter stat={stat} />
                </p>
                <p className="mt-2 text-xs font-medium tracking-wide text-[#6e6e73] dark:text-[#86868b]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal3D>
      </div>
    </section>
  );
}
