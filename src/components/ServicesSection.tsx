"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowUpRight, Check, Clock, X } from "lucide-react";
import { DynamicIcon } from "@/components/icons";
import { Magnetic } from "@/components/TitaniumPrimitives";
import { Popup3DPanel, Reveal3D, ScrollTiltFrame, WordReveal3D } from "@/components/Scroll3D";
import type { ServiceSculptureKind } from "@/components/ServiceStage3D";
import type { ServiceItem } from "@/types";

const ServiceStage3D = dynamic(
  () => import("@/components/ServiceStage3D").then((m) => m.ServiceStage3D),
  { ssr: false }
);

interface FlagshipExperience {
  id: string;
  number: string;
  title: string;
  sculpture: ServiceSculptureKind;
  eyebrow: string;
  headline: string;
  description: string;
  deliverables: string[];
  timeline: string;
  icon: string;
}

function mapServiceToFlagship(services: ServiceItem[]): {
  flagships: FlagshipExperience[];
  extras: ServiceItem[];
} {
  const find = (match: string) =>
    services.find((s) => s.title.toLowerCase().includes(match));

  const web = find("website");
  const ai = find("ai");
  const auto = find("automation");
  const custom = find("custom");

  const flagships: FlagshipExperience[] = [
    {
      id: web?.id || "exp-web",
      number: "01",
      title: web?.title || "Website Development",
      sculpture: "website",
      eyebrow: "Edge Architecture · Next.js",
      headline: "Websites that feel engineered, not templated.",
      description:
        web?.fullDescription ||
        "Flagship corporate sites, luxury e-commerce storefronts, and high-converting landing platforms built for sub-second speed and commanding presence.",
      deliverables: web?.deliverables || [
        "Business websites",
        "Corporate websites",
        "E-commerce storefronts",
        "Landing pages",
      ],
      timeline: web?.timeline || "2–5 weeks",
      icon: "globe",
    },
    {
      id: ai?.id || "exp-ai",
      number: "02",
      title: ai?.title || "AI & Intelligent Solutions",
      sculpture: "ai",
      eyebrow: "Autonomous Intelligence · Agents",
      headline: "Intelligence woven directly into your workflow.",
      description:
        ai?.fullDescription ||
        "Grounded AI assistants, automated document intelligence, smart customer support, and executive analytics dashboards tuned to your business data.",
      deliverables: ai?.deliverables || [
        "AI chatbots",
        "Intelligent customer support",
        "Document processing",
        "Data analytics dashboards",
      ],
      timeline: ai?.timeline || "3–6 weeks",
      icon: "sparkles",
    },
    {
      id: auto?.id || "exp-auto",
      number: "03",
      title: auto?.title || "Business Automation",
      sculpture: "automation",
      eyebrow: "Kinetic Workflows · 24/7 Sync",
      headline: "Operations that move without manual friction.",
      description:
        auto?.fullDescription ||
        "End-to-end WhatsApp Business API alerts, automated booking confirmations, GST invoice generation, and zero-touch email pipelines.",
      deliverables: auto?.deliverables || [
        "Automated booking systems",
        "WhatsApp integrations",
        "Invoice generation",
        "Workflow automation",
      ],
      timeline: auto?.timeline || "1–4 weeks",
      icon: "workflow",
    },
    {
      id: custom?.id || "exp-custom",
      number: "04",
      title: custom?.title || "Custom Software & Applications",
      sculpture: "software",
      eyebrow: "Bespoke Systems · Cloud Native",
      headline: "Software molded around how you actually scale.",
      description:
        custom?.fullDescription ||
        "Clinic booking portals, hospital & school management suites, CRM platforms, and real-time operational dashboards built for reliability.",
      deliverables: custom?.deliverables || [
        "Clinic & hospital portals",
        "School management systems",
        "Business dashboards",
        "Online booking platforms",
      ],
      timeline: custom?.timeline || "4–10 weeks",
      icon: "layers",
    },
  ];

  const usedIds = new Set([web?.id, ai?.id, auto?.id, custom?.id].filter(Boolean));
  const extras = services.filter((s) => !usedIds.has(s.id));
  return { flagships, extras };
}

export function ServicesSection({
  services,
  onRequestService,
}: {
  services: ServiceItem[];
  onRequestService: (serviceTitle: string) => void;
}) {
  const { flagships, extras } = useMemo(() => mapServiceToFlagship(services), [services]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalItem, setModalItem] = useState<{
    number: string;
    title: string;
    description: string;
    deliverables: string[];
    timeline: string;
    icon: string;
  } | null>(null);

  const chapterRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    chapterRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveIndex(idx);
            }
          });
        },
        { rootMargin: "-35% 0px -35% 0px", threshold: 0.05 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, [flagships.length]);

  const activeFlagship = flagships[activeIndex] ?? flagships[0];

  return (
    <section id="services" className="band-graphite relative scroll-mt-20 overflow-x-clip py-20 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.26em] text-[#71717a]">
            Four Core Disciplines
          </p>
          <h2 className="mt-4 text-[clamp(1.95rem,5.4vw,4.5rem)] font-semibold leading-[1.06] tracking-[-0.038em] sm:leading-[1.02] sm:tracking-[-0.042em]">
            <WordReveal3D
              text="Engineered in obsidian. Built to dominate."
              align="left"
              wordClassName="titanium-text"
            />
          </h2>
        </div>

        {/* Mobile/Tablet Real-Time 3D Artifact Stage (full 3D preserved on mobile!) */}
        <Reveal3D rotateX={10} scale={0.9} y={28} className="mt-8 lg:hidden">
          <div className="titanium-panel relative overflow-hidden rounded-[26px] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#71717a]">
                  Interactive 3D Artifact
                </p>
                <p className="truncate text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                  {activeFlagship.number} · {activeFlagship.title}
                </p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                {flagships.map((f, i) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold transition-all ${
                      i === activeIndex
                        ? "bg-[#1d1d1f] text-white dark:bg-[#f5f5f7] dark:text-[#09090b]"
                        : "bg-black/[0.06] text-[#515154] dark:bg-white/[0.08] dark:text-[#a1a1aa]"
                    }`}
                  >
                    {f.number}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative mt-2 h-[220px] w-full sm:h-[280px]">
              <ServiceStage3D kind={activeFlagship.sculpture} />
            </div>
          </div>
        </Reveal3D>

        {/* Sticky Desktop 3D Stage + Interactive Chapters */}
        <div className="mt-8 grid min-w-0 gap-6 sm:mt-12 sm:gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: 4 Interactive Service Chapters */}
          <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-6 lg:space-y-12">
            {flagships.map((exp, idx) => {
              const isActive = idx === activeIndex;
              return (
                <ScrollTiltFrame
                  key={exp.id}
                  rotateFrom={16}
                  scaleFrom={0.78}
                  yFrom={64}
                >
                <div
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  onClick={() => setActiveIndex(idx)}
                  className={`titanium-panel titanium-sheen relative cursor-pointer overflow-hidden rounded-[24px] p-5 transition-all duration-500 sm:rounded-[30px] sm:p-9 lg:min-h-[420px] lg:flex lg:flex-col lg:justify-between ${
                    isActive
                      ? "border-black/20 opacity-100 shadow-[0_38px_90px_-24px_rgba(0,0,0,0.4)] dark:border-white/25 dark:shadow-[0_42px_95px_-22px_rgba(0,0,0,0.98),inset_0_1px_0_rgba(255,255,255,0.22)]"
                      : "opacity-80 hover:opacity-100"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-black/10 bg-black/[0.04] text-[#1d1d1f] dark:border-white/15 dark:bg-gradient-to-b dark:from-white/[0.12] dark:to-white/[0.03] dark:text-[#f5f5f7]">
                        <DynamicIcon name={exp.icon} className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-medium tracking-[0.22em] text-[#71717a]">
                        {exp.number} / 04
                      </span>
                    </div>

                    <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
                      {exp.eyebrow}
                    </p>
                    <h3 className="titanium-text mt-2 text-[clamp(1.45rem,4.6vw,2.25rem)] font-semibold leading-tight tracking-[-0.03em]">
                      {exp.title}
                    </h3>
                    <p className="mt-3 text-sm font-medium text-[#1d1d1f] sm:text-base dark:text-[#e4e4e7]">
                      {exp.headline}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#515154] dark:text-[#a1a1aa]">
                      {exp.description}
                    </p>
                  </div>

                  <div className="mt-7 border-t border-black/[0.07] pt-5 dark:border-white/[0.08]">
                    <div className="grid gap-2 sm:grid-cols-2">
                      {exp.deliverables.slice(0, 4).map((item) => (
                        <div key={item} className="flex items-center gap-2 text-xs font-medium text-[#3a3a3c] dark:text-[#d4d4d8]">
                          <span className="h-1 w-1 shrink-0 rounded-full bg-[#71717a] dark:bg-[#e4e4e7]" />
                          <span className="truncate">{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#71717a]">
                        <Clock className="h-3.5 w-3.5" />
                        {exp.timeline}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setModalItem({
                            number: exp.number,
                            title: exp.title,
                            description: exp.description,
                            deliverables: exp.deliverables,
                            timeline: exp.timeline,
                            icon: exp.icon,
                          });
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d1d1f] hover:opacity-75 dark:text-[#f5f5f7]"
                      >
                        Full Specifications
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
                </ScrollTiltFrame>
              );
            })}
          </div>

          {/* Sticky Real-Time React Three Fiber 3D Sculpture Stage (Desktop) */}
          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-28">
              <div className="titanium-panel relative flex h-[560px] flex-col justify-between overflow-hidden rounded-[34px] p-7">
                {/* Ambient studio top rim light */}
                <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-80 -translate-x-1/2 rounded-full bg-white/[0.08] blur-[90px]" />

                <div className="relative z-10 flex items-center justify-between">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
                      Interactive 3D Artifact
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                      {activeFlagship.number} · {activeFlagship.title}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    {flagships.map((f, i) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setActiveIndex(i)}
                        aria-label={`View ${f.title} 3D model`}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          i === activeIndex
                            ? "w-7 bg-[#1d1d1f] dark:bg-[#f5f5f7]"
                            : "w-2 bg-black/15 hover:bg-black/30 dark:bg-white/20 dark:hover:bg-white/40"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Live R3F 3D WebGL Viewport */}
                <div className="relative flex-1">
                  <ServiceStage3D kind={activeFlagship.sculpture} />
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-black/[0.07] pt-4 text-xs text-[#71717a] dark:border-white/[0.08]">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                    Move cursor to inspect 3D light
                  </span>
                  <Magnetic strength={0.16}>
                    <button
                      type="button"
                      onClick={() => {
                        onRequestService(activeFlagship.title);
                        document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="btn-titanium inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-semibold"
                    >
                      Request This
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </Magnetic>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional CMS Services (e.g. Mobile Apps, UI/UX & Branding) */}
        {extras.length > 0 && (
          <div className="mt-16 border-t border-black/[0.08] pt-12 dark:border-white/[0.08]">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#71717a]">
              Additional Disciplines
            </p>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {extras.map((srv) => (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() =>
                    setModalItem({
                      number: srv.number,
                      title: srv.title,
                      description: srv.fullDescription,
                      deliverables: srv.deliverables,
                      timeline: srv.timeline,
                      icon: srv.icon,
                    })
                  }
                  className="titanium-panel titanium-panel-hover flex items-start justify-between gap-4 rounded-[26px] p-6 text-left"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/10 bg-black/[0.04] dark:border-white/14 dark:bg-white/[0.06]">
                      <DynamicIcon name={srv.icon} className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {srv.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#515154] dark:text-[#a1a1aa]">
                        {srv.shortDescription}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#71717a]" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3D Pop-Out Service Detail Modal */}
      <Popup3DPanel open={Boolean(modalItem)} onClose={() => setModalItem(null)} maxWidthClass="max-w-2xl">
        {modalItem && (
          <div className="p-7 sm:p-10">
            <button
              type="button"
              onClick={() => setModalItem(null)}
              aria-label="Close service details"
              className="btn-graphite absolute top-6 right-6 flex h-9 w-9 items-center justify-center rounded-full"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-black/10 bg-black/[0.04] dark:border-white/15 dark:bg-white/[0.08]">
                <DynamicIcon name={modalItem.icon} className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717a]">
                  Discipline {modalItem.number}
                </p>
                <h3 className="titanium-text text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                  {modalItem.title}
                </h3>
              </div>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-[#515154] sm:text-base dark:text-[#a1a1aa]">
              {modalItem.description}
            </p>

            <div className="mt-7 rounded-2xl border border-black/[0.07] bg-black/[0.025] p-6 dark:border-white/[0.08] dark:bg-white/[0.03]">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#71717a]">
                Deliverables
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {modalItem.deliverables.map((item) => (
                  <div key={item} className="flex items-center gap-2.5 text-sm font-medium text-[#1d1d1f] dark:text-[#e5e5ea]">
                    <Check className="h-4 w-4 shrink-0 text-[#71717a] dark:text-[#d4d4d8]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="inline-flex items-center gap-2 text-xs text-[#71717a]">
                <Clock className="h-4 w-4" />
                Typical timeline: <strong className="text-[#1d1d1f] dark:text-[#f5f5f7]">{modalItem.timeline}</strong>
              </span>
              <Magnetic strength={0.18}>
                <button
                  type="button"
                  onClick={() => {
                    onRequestService(modalItem.title);
                    setModalItem(null);
                    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="btn-titanium inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                >
                  Start {modalItem.title}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </Magnetic>
            </div>
          </div>
        )}
      </Popup3DPanel>
    </section>
  );
}
