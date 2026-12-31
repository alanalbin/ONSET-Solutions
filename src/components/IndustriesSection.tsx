"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { DynamicIcon } from "@/components/icons";
import { Magnetic } from "@/components/TitaniumPrimitives";
import { Reveal3D, ScrollTiltFrame, WordReveal3D } from "@/components/Scroll3D";
import type { IndustrySolution } from "@/types";

export function IndustriesSection({
  headline,
  subheading,
  industries,
  onSelectIndustry,
}: {
  headline: string;
  subheading: string;
  industries: IndustrySolution[];
  onSelectIndustry: (industryName: string) => void;
}) {
  const [activeId, setActiveId] = useState<string>(industries[0]?.id ?? "");
  const active = industries.find((i) => i.id === activeId) ?? industries[0];

  if (!active) return null;

  return (
    <section id="industries" className="band-obsidian relative scroll-mt-20 overflow-x-clip py-20 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-[#86868b]">
            Sector Architecture
          </p>
          <h2 className="mt-4 text-[clamp(1.85rem,5vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.036em] sm:leading-[1.06] sm:tracking-[-0.038em]">
            <WordReveal3D text={headline} wordClassName="titanium-text" />
          </h2>
          <Reveal3D delay={0.12} rotateX={8} y={20} scale={0.96}>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[#515154] sm:text-base dark:text-[#a1a1a6]">
              {subheading}
            </p>
          </Reveal3D>
        </div>

        {/* Sleek anodized pill selector bar */}
        <Reveal3D delay={0.08} rotateX={12} y={24} scale={0.96} className="mt-12 flex justify-center">
          <div className="inline-flex max-w-full flex-wrap justify-center gap-1 rounded-[24px] border border-black/[0.08] bg-black/[0.03] p-1.5 backdrop-blur-xl sm:gap-1.5 sm:rounded-full dark:border-white/[0.1] dark:bg-white/[0.04]">
            {industries.map((ind) => {
              const isSelected = ind.id === active.id;
              return (
                <button
                  key={ind.id}
                  type="button"
                  onClick={() => setActiveId(ind.id)}
                  className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors sm:px-5 sm:text-[13px] ${
                    isSelected
                      ? "text-[#f5f5f7] dark:text-[#09090b]"
                      : "text-[#515154] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="industryPill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#1d1d1f] dark:bg-[#f5f5f7]"
                    />
                  )}
                  <span className="relative z-10">{ind.name}</span>
                </button>
              );
            })}
          </div>
        </Reveal3D>

        {/* 3D Flip & Unfold Spotlight Stage emerging on scroll */}
        <ScrollTiltFrame rotateFrom={11} scaleFrom={0.92} yFrom={34} className="mx-auto mt-10 max-w-5xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, rotateX: -11, scale: 0.94, y: 18, filter: "blur(6px)" }}
              animate={{ opacity: 1, rotateX: 0, scale: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, rotateX: 9, scale: 0.95, y: -14, filter: "blur(4px)" }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformPerspective: 1300, transformStyle: "preserve-3d" }}
              className="titanium-panel titanium-sheen relative overflow-hidden rounded-[24px] p-5 sm:rounded-[32px] sm:p-10 lg:p-12"
            >
              <div className="pointer-events-none absolute -top-28 right-1/4 h-56 w-96 rounded-full bg-white/[0.06] blur-[100px]" />

              <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-6">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-black/10 bg-black/[0.04] dark:border-white/15 dark:bg-gradient-to-b dark:from-white/[0.12] dark:to-white/[0.03] dark:text-white">
                      <DynamicIcon name={active.icon} className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#86868b]">
                      Industry Suite
                    </span>
                  </div>

                  <h3 className="titanium-text mt-5 text-[clamp(1.65rem,4.5vw,2.25rem)] font-semibold tracking-[-0.032em] sm:mt-6">
                    {active.name}
                  </h3>
                  <p className="mt-3 text-base font-medium text-[#1d1d1f] dark:text-[#e5e5ea]">
                    {active.tagline}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#515154] sm:text-[15px] dark:text-[#a1a1a6]">
                    {active.description}
                  </p>

                  {active.metricValue && (
                    <div className="mt-8 inline-flex items-baseline gap-3 border-t border-black/[0.08] pt-5 dark:border-white/[0.09]">
                      <span className="titanium-text text-4xl font-semibold tracking-[-0.04em]">
                        {active.metricValue}
                      </span>
                      <span className="text-xs font-medium text-[#86868b]">
                        {active.metricLabel}
                      </span>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-6">
                  <div className="rounded-[24px] border border-black/[0.07] bg-black/[0.025] p-6 dark:border-white/[0.08] dark:bg-white/[0.025]">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#86868b]">
                      Included Capabilities
                    </p>
                    <ul className="mt-5 space-y-3">
                      {active.capabilities.map((cap) => (
                        <li
                          key={cap}
                          className="flex items-center gap-3 border-b border-black/[0.05] pb-3 text-sm font-medium text-[#1d1d1f] last:border-b-0 last:pb-0 dark:border-white/[0.06] dark:text-[#e5e5ea]"
                        >
                          <Check className="h-4 w-4 shrink-0 text-[#86868b] dark:text-[#d1d1d6]" />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-7">
                      <Magnetic strength={0.18} className="w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectIndustry(active.name);
                            document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                          }}
                          className="btn-titanium inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold sm:w-auto"
                        >
                          Build for {active.name}
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </Magnetic>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </ScrollTiltFrame>
      </div>
    </section>
  );
}
