"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { EcosystemVisual } from "@/components/EcosystemVisual";
import { Magnetic } from "@/components/TitaniumPrimitives";
import { Reveal3D, ScrollTiltFrame, WordReveal3D } from "@/components/Scroll3D";
import type { SiteContent, StatCounter } from "@/types";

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
    <section className="relative overflow-x-clip pt-36 pb-20 sm:pt-44 sm:pb-28">
      {/* Subtle radial contrast veil keeping oversized editorial typography crisp over the live 3D world */}
      <div className="pointer-events-none absolute inset-x-0 top-24 h-[520px] bg-[radial-gradient(ellipse_50%_50%_at_50%_45%,rgba(245,245,247,0.58)_0%,transparent_76%)] dark:bg-[radial-gradient(ellipse_50%_50%_at_50%_45%,rgba(3,3,4,0.55)_0%,transparent_76%)]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/50 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#515154] backdrop-blur-md dark:border-white/15 dark:bg-black/45 dark:text-[#d1d1d6]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#1d1d1f] dark:bg-[#f5f5f7]" />
            {content.heroBadge}
          </motion.div>

          <h1 className="mt-7 text-[clamp(2.65rem,6.8vw,5.75rem)] font-semibold leading-[0.98] tracking-[-0.048em]">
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
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#515154] sm:text-lg dark:text-[#c7c7cf]"
          >
            {content.heroSubheading}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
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

        {/* Continuous scroll-driven 3D Ecosystem Hardware Stage */}
        <div className="mt-20 sm:mt-24">
          <ScrollTiltFrame rotateFrom={12} scaleFrom={0.9} yFrom={40}>
            <EcosystemVisual />
          </ScrollTiltFrame>
        </div>

        {/* Precision Titanium Metric Strip */}
        <Reveal3D y={20} scale={0.97} className="mt-16 sm:mt-20">
          <div className="mx-auto grid max-w-5xl grid-cols-2 divide-y divide-black/[0.08] border-y border-black/[0.08] bg-white/30 backdrop-blur-md lg:grid-cols-4 lg:divide-x lg:divide-y-0 dark:divide-white/[0.1] dark:border-white/[0.1] dark:bg-black/30">
            {content.stats.map((stat) => (
              <div key={stat.id} className="px-6 py-8 text-center">
                <p className="titanium-text text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                  <AnimatedCounter stat={stat} />
                </p>
                <p className="mt-2 text-xs font-medium tracking-wide text-[#6e6e73] dark:text-[#a1a1aa]">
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
