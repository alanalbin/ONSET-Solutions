"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { EcosystemVisual } from "@/components/EcosystemVisual";
import { Magnetic } from "@/components/TitaniumPrimitives";
import { Reveal3D, ScrollTiltFrame, WordReveal3D } from "@/components/Scroll3D";
import type { SiteContent, StatCounter } from "@/types";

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
    const duration = 900;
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
  return (
    <section className="band-obsidian relative overflow-x-clip pt-28 pb-16 sm:pt-40 sm:pb-24 lg:pt-44 lg:pb-28">
      {/* Subtle overhead ambient studio light */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[140vw] max-w-[900px] -translate-x-1/2 rounded-full bg-white/[0.05] blur-[120px] sm:h-[540px] dark:bg-white/[0.06]" />
      <div className="bg-titanium-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_65%_55%_at_50%_18%,black,transparent_80%)]" />

      {/* Full-bleed edge-to-edge 3D canvas (zero box clipping, mobile-adapted scale) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[82svh] max-h-[1100px] min-h-[520px] opacity-40 [mask-image:linear-gradient(to_bottom,black_55%,transparent_96%)] sm:h-[100svh] sm:min-h-[680px] dark:opacity-55">
        <ObsidianHeroR3F className="h-full w-full" />
      </div>

      {/* Subtle radial scrim behind center headline for crisp contrast */}
      <div className="pointer-events-none absolute inset-x-0 top-24 h-[520px] bg-[radial-gradient(ellipse_48%_50%_at_50%_45%,rgba(245,245,247,0.72)_0%,transparent_76%)] dark:bg-[radial-gradient(ellipse_48%_50%_at_50%_45%,rgba(3,3,4,0.76)_0%,transparent_76%)]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-black/[0.03] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#515154] backdrop-blur-md dark:border-white/14 dark:bg-black/45 dark:text-[#d1d1d6]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#1d1d1f] dark:bg-[#f5f5f7]" />
            {content.heroBadge}
          </motion.div>

          <h1 className="mt-6 text-[clamp(2.05rem,7.2vw,5.65rem)] font-semibold leading-[1.03] tracking-[-0.042em] sm:mt-7 sm:leading-[0.98] sm:tracking-[-0.048em]">
            <WordReveal3D
              text={content.heroHeadline}
              wordClassName="titanium-text"
              immediate
              delay={0.08}
            />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-5 max-w-2xl px-1 text-[15px] leading-relaxed text-[#515154] sm:mt-6 sm:text-lg dark:text-[#b5b5bc]"
          >
            {content.heroSubheading}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:mt-10 sm:w-auto sm:flex-row sm:items-center sm:gap-3.5"
          >
            <Magnetic className="w-full sm:w-auto">
              <a
                href="#services"
                className="btn-titanium group inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold tracking-[-0.01em] sm:w-auto sm:px-8"
              >
                {content.primaryCtaLabel}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
            </Magnetic>
            <Magnetic className="w-full sm:w-auto">
              <a
                href="#contact"
                className="btn-graphite inline-flex min-h-[46px] w-full items-center justify-center rounded-full px-7 py-3.5 text-sm font-semibold tracking-[-0.01em] sm:w-auto sm:px-8"
              >
                {content.secondaryCtaLabel}
              </a>
            </Magnetic>
          </motion.div>
        </div>

        {/* Scroll-scrubbed 3D Ecosystem Hardware Stage */}
        <div className="mt-14 sm:mt-20 lg:mt-24">
          <ScrollTiltFrame rotateFrom={16} scaleFrom={0.8} yFrom={56}>
            <EcosystemVisual />
          </ScrollTiltFrame>
        </div>

        {/* Precision Titanium Metric Strip (renders only when real stats are configured) */}
        {content.stats.length > 0 && (
          <Reveal3D y={48} scale={0.86} rotateX={14} className="mt-16 sm:mt-20">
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
        )}
      </div>
    </section>
  );
}
