"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { DynamicIcon } from "@/components/icons";
import { DepthParallax, Reveal3D, WordReveal3D } from "@/components/Scroll3D";
import type { ProcessStep } from "@/types";

export function ProcessSection({
  headline,
  subheading,
  steps,
}: {
  headline: string;
  subheading: string;
  steps: ProcessStep[];
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "end 55%"],
  });
  const lineScale = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });
  const glowX = useTransform(lineScale, [0, 1], ["-10%", "100%"]);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="band-obsidian relative scroll-mt-20 overflow-x-clip py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-[#86868b]">
            Methodology
          </p>
          <h2 className="mt-4 text-[clamp(1.85rem,5vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.036em] sm:leading-[1.06] sm:tracking-[-0.038em]">
            <WordReveal3D text={headline} wordClassName="titanium-text" />
          </h2>
          <Reveal3D delay={0.1} rotateX={8} y={20} scale={0.96}>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[#515154] sm:text-base dark:text-[#a1a1a6]">
              {subheading}
            </p>
          </Reveal3D>
        </div>

        {/* Continuous scroll-linked animated connecting line */}
        <div className="relative mt-14 h-[2px] w-full overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/[0.09]">
          <motion.div
            style={{ scaleX: lineScale, transformOrigin: "0% 50%" }}
            className="h-full w-full bg-gradient-to-r from-[#52525b] via-[#d4d4d8] to-[#ffffff]"
          />
          <motion.div
            aria-hidden="true"
            style={{ left: glowX }}
            className="absolute -top-1 h-2.5 w-16 -translate-x-1/2 rounded-full bg-white/60 blur-sm"
          />
        </div>

        {/* Architectural 3D Process Grid with floating numbered depth chips */}
        <div className="mt-5 overflow-hidden rounded-[32px] border border-black/[0.08] bg-black/[0.02] dark:border-white/[0.09] dark:bg-white/[0.015]">
          <div className="grid divide-y divide-black/[0.08] md:grid-cols-2 lg:grid-cols-3 lg:divide-y-0 dark:divide-white/[0.08]">
            {steps.map((step, idx) => (
              <Reveal3D
                key={step.number}
                delay={(idx % 3) * 0.08}
                rotateX={14}
                scale={0.92}
                y={36}
                className={`group relative flex flex-col justify-between p-6 transition-colors hover:bg-black/[0.025] sm:p-9 lg:p-10 dark:hover:bg-white/[0.035] ${
                  idx < 3 ? "lg:border-b lg:border-black/[0.08] dark:lg:border-white/[0.08]" : ""
                } ${idx % 3 !== 2 ? "lg:border-r lg:border-black/[0.08] dark:lg:border-white/[0.08]" : ""}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-black/10 bg-black/[0.04] text-[#1d1d1f] transition-transform duration-300 group-hover:scale-110 dark:border-white/14 dark:bg-gradient-to-b dark:from-white/[0.1] dark:to-white/[0.02] dark:text-[#f5f5f7]">
                    <DynamicIcon name={step.icon} className="h-5 w-5" />
                  </div>
                  <DepthParallax offsetY={10}>
                    <span className="inline-flex rounded-full border border-black/10 bg-black/[0.03] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#86868b] dark:border-white/12 dark:bg-white/[0.04]">
                      {step.duration}
                    </span>
                  </DepthParallax>
                </div>

                <div className="mt-10">
                  <span className="titanium-silver font-mono text-sm font-semibold tracking-[0.2em]">
                    {step.number}
                  </span>
                  <h3 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#515154] dark:text-[#a1a1a6]">
                    {step.description}
                  </p>
                </div>
              </Reveal3D>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
