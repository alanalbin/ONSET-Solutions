"use client";

import React, { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ExternalLink, Layers, X } from "lucide-react";
import { Magnetic, TiltCard } from "@/components/TitaniumPrimitives";
import { Popup3DPanel, Reveal3D, WordReveal3D } from "@/components/Scroll3D";
import type { ProjectItem } from "@/types";
import { isSafeUrl } from "@/lib/utils";

export function ProjectsSection({
  headline,
  subheading,
  projects,
  onStartSimilar,
}: {
  headline: string;
  subheading: string;
  projects: ProjectItem[];
  onStartSimilar: (industry: string) => void;
}) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const [activeCategory, setActiveCategory] = useState("All");
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [activeCategory, projects]);

  const scrollGallery = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 440, behavior: "smooth" });
  };

  return (
    <section id="projects" className="band-graphite relative scroll-mt-20 overflow-x-clip py-20 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-[#86868b]">
              Selected Work
            </p>
            <h2 className="mt-4 text-[clamp(1.85rem,5vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.036em] sm:leading-[1.06] sm:tracking-[-0.038em]">
              <WordReveal3D text={headline} align="left" wordClassName="titanium-text" />
            </h2>
            <Reveal3D delay={0.1} rotateX={8} y={20} scale={0.96}>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#515154] sm:text-[15px] dark:text-[#a1a1a6]">
                {subheading}
              </p>
            </Reveal3D>
          </div>

          {/* Clean carousel controls on desktop when viewing all projects */}
          <div className="hidden items-center gap-2 lg:flex">
            <button
              type="button"
              onClick={() => scrollGallery(-1)}
              aria-label="Scroll projects left"
              className="btn-graphite flex h-10 w-10 items-center justify-center rounded-full"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollGallery(1)}
              aria-label="Scroll projects right"
              className="btn-graphite flex h-10 w-10 items-center justify-center rounded-full"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-10 flex flex-wrap gap-1.5">
          <div className="inline-flex flex-wrap gap-1 rounded-full border border-black/[0.08] bg-black/[0.03] p-1 backdrop-blur-xl dark:border-white/[0.1] dark:bg-white/[0.04]">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors sm:text-[13px] ${
                    active
                      ? "text-[#f5f5f7] dark:text-[#09090b]"
                      : "text-[#515154] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="projectFilterPill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#1d1d1f] dark:bg-[#f5f5f7]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Smooth Horizontal 3D Project Showcase (isolated from outer rotateX for buttery mobile touch swipe) */}
        <div
          ref={scrollerRef}
          data-lenis-prevent
          className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-pl-1 pb-6 touch-pan-x sm:mt-12 sm:gap-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [-webkit-overflow-scrolling:touch]"
        >
          {filtered.map((project, idx) => (
            <Reveal3D
              key={project.id}
              rotateX={14}
              rotateY={idx % 2 === 0 ? 4 : -4}
              scale={0.82}
              y={44}
              z={-90}
              className="w-[min(86vw,360px)] shrink-0 snap-start sm:w-[420px] lg:w-[460px]"
            >
              <TiltCard
                maxTilt={3.6}
                className="titanium-sheen group flex h-full flex-col rounded-[28px] p-2.5"
              >
                <button
                  type="button"
                  onClick={() => setSelected(project)}
                  className="relative z-20 aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-black text-left"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 dark:brightness-95 dark:group-hover:brightness-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[10px] font-medium tracking-wide text-[#f5f5f7] backdrop-blur-md">
                    {project.industry}
                  </span>
                  <span className="absolute right-3 bottom-3 font-mono text-[10px] text-white/75">
                    {project.year}
                  </span>
                </button>

                <div className="relative z-20 flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                    {project.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#515154] dark:text-[#a1a1a6]">
                    {project.shortDescription}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {project.technologies.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-black/[0.08] bg-black/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-[#515154] dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#a1a1a6]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-black/[0.06] pt-5 dark:border-white/[0.07]">
                    <span className="truncate text-xs text-[#86868b]">
                      {project.client || project.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelected(project)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d1d1f] transition-opacity hover:opacity-70 dark:text-[#f5f5f7]"
                    >
                      View Project
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </TiltCard>
            </Reveal3D>
          ))}
        </div>
      </div>

      {/* 3D Pop-Out Case Study Modal */}
      <Popup3DPanel open={Boolean(selected)} onClose={() => setSelected(null)} maxWidthClass="max-w-3xl">
        {selected && (
          <div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close case study"
              className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition-colors hover:bg-black/80"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <motion.img
                initial={{ scale: 1.08 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                src={selected.imageUrl}
                alt={selected.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d10] via-[#0d0d10]/30 to-transparent" />
              <div className="absolute right-6 bottom-6 left-6 sm:right-8 sm:left-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/70">
                  {selected.industry} · {selected.year}
                </p>
                <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                  {selected.title}
                </h3>
                {selected.client && (
                  <p className="mt-1 text-xs text-white/65">Client — {selected.client}</p>
                )}
              </div>
            </div>

            <div className="space-y-7 p-6 sm:p-9">
              <p className="text-sm leading-relaxed text-[#515154] sm:text-base dark:text-[#a1a1a6]">
                {selected.shortDescription}
              </p>

              {(selected.challenge || selected.solution) && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {selected.challenge && (
                    <div className="rounded-2xl border border-black/[0.07] bg-black/[0.025] p-5 dark:border-white/[0.08] dark:bg-white/[0.03]">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#86868b]">
                        Challenge
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#3a3a3c] dark:text-[#d1d1d6]">
                        {selected.challenge}
                      </p>
                    </div>
                  )}
                  {selected.solution && (
                    <div className="rounded-2xl border border-black/[0.07] bg-black/[0.04] p-5 dark:border-white/[0.12] dark:bg-white/[0.05]">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#515154] dark:text-[#d1d1d6]">
                        Solution
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {selected.solution}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {selected.outcomes.length > 0 && (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#86868b]">
                    Measured Impact
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {selected.outcomes.map((outcome) => (
                      <li key={outcome} className="flex items-start gap-2.5 text-sm font-medium text-[#1d1d1f] dark:text-[#e5e5ea]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#86868b] dark:text-white" />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#86868b]">
                  <Layers className="h-3.5 w-3.5" />
                  Architecture
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selected.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-black/[0.08] bg-black/[0.03] px-3.5 py-1 font-mono text-xs text-[#3a3a3c] dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#d1d1d6]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-black/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08]">
                {selected.liveUrl && isSafeUrl(selected.liveUrl) ? (
                  <a
                    href={selected.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#515154] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white"
                  >
                    Live Preview
                    <ExternalLink className="h-4 w-4" />
                  </a>
                ) : (
                  <span />
                )}

                <Magnetic strength={0.18}>
                  <button
                    type="button"
                    onClick={() => {
                      onStartSimilar(selected.industry);
                      setSelected(null);
                      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="btn-titanium inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                  >
                    Build Something Similar
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </Magnetic>
              </div>
            </div>
          </div>
        )}
      </Popup3DPanel>
    </section>
  );
}
