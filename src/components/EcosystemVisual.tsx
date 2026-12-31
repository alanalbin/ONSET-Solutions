"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Globe,
  Layers,
  Smartphone,
  Workflow,
  Palette,
  Sparkles,
  ArrowUpRight,
  CircleDot,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { TiltCard } from "@/components/TitaniumPrimitives";

interface SystemModule {
  id: string;
  index: string;
  label: string;
  spec: string;
  summary: string;
  latency: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MODULES: SystemModule[] = [
  {
    id: "web",
    index: "01",
    label: "Web Platforms",
    spec: "Next.js · Edge Architecture",
    summary: "Corporate flagships, storefronts, and high-conversion web systems engineered for sub-second response.",
    latency: "0.4s LCP",
    icon: Globe,
  },
  {
    id: "apps",
    index: "02",
    label: "Custom Software",
    spec: "Cloud APIs · Role-Based",
    summary: "Appointment booking portals, school & hospital suites, CRMs, and live executive dashboards.",
    latency: "99.9% SLA",
    icon: Layers,
  },
  {
    id: "mobile",
    index: "03",
    label: "Mobile Apps",
    spec: "iOS & Android · Realtime",
    summary: "Customer ordering apps, field workforce portals, and live GPS fleet tracking experiences.",
    latency: "60fps UI",
    icon: Smartphone,
  },
  {
    id: "automation",
    index: "04",
    label: "Automation",
    spec: "WhatsApp · Billing · Email",
    summary: "Connected workflows that trigger bookings, instant invoices, and notifications automatically.",
    latency: "24/7 Sync",
    icon: Workflow,
  },
  {
    id: "design",
    index: "05",
    label: "UI/UX & Brand",
    spec: "Design Systems · Identity",
    summary: "Minimalist interfaces, cohesive visual language, and sharp brand experiences built to endure.",
    latency: "Pixel-Exact",
    icon: Palette,
  },
  {
    id: "ai",
    index: "06",
    label: "AI Systems",
    spec: "Agents · Document Intel",
    summary: "Grounded support assistants, automated document extraction, and predictive analytics engines.",
    latency: "Autonomous",
    icon: Sparkles,
  },
];

export function EcosystemVisual() {
  const [activeId, setActiveId] = useState<string>("web");
  const active = MODULES.find((m) => m.id === activeId) ?? MODULES[0];
  const ActiveIcon = active.icon;

  return (
    <TiltCard
      maxTilt={2.4}
      className="titanium-sheen mx-auto w-full max-w-5xl rounded-[24px] p-4 sm:rounded-[32px] sm:p-7"
    >
      {/* Subtle top hardware window bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2.5 border-b border-black/[0.06] pb-3.5 sm:gap-3 sm:pb-4 dark:border-white/[0.08]">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <BrandMark className="h-7 w-7" />
          <div className="flex min-w-0 items-baseline gap-2.5">
            <span className="truncate text-[13px] font-semibold tracking-[-0.015em] text-[#1d1d1f] sm:text-sm dark:text-[#f5f5f7]">
              OnSet Core Architecture
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-[#86868b] sm:inline">
              Unified Digital Ecosystem
            </span>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/10 bg-black/[0.03] px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-[#515154] sm:px-3 sm:text-[10px] sm:tracking-[0.16em] dark:border-white/12 dark:bg-white/[0.04] dark:text-[#a1a1a6]">
          <CircleDot className="h-3 w-3 text-[#1d1d1f] dark:text-white" />
          System Active
        </span>
      </div>

      {/* Layered 3D hardware stage grid */}
      <div className="relative z-20 mt-5 grid min-w-0 gap-4 sm:mt-6 sm:gap-5 lg:grid-cols-12">
        {/* Left column: interactive module selector rail */}
        <div className="grid min-w-0 grid-cols-1 gap-1.5 min-[400px]:grid-cols-2 sm:grid-cols-3 sm:gap-2 lg:col-span-5 lg:grid-cols-1">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const isSelected = mod.id === activeId;
            return (
              <button
                key={mod.id}
                type="button"
                onMouseEnter={() => setActiveId(mod.id)}
                onClick={() => setActiveId(mod.id)}
                className={`group flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-200 ${
                  isSelected
                    ? "border-black/15 bg-black/[0.05] text-[#1d1d1f] shadow-sm dark:border-white/22 dark:bg-white/[0.09] dark:text-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                    : "border-transparent bg-transparent text-[#6e6e73] hover:bg-black/[0.03] hover:text-[#1d1d1f] dark:text-[#86868b] dark:hover:bg-white/[0.04] dark:hover:text-[#e5e5ea]"
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-[10px] text-[#86868b]">{mod.index}</span>
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate text-xs font-semibold sm:text-[13px]">{mod.label}</span>
                </span>
                <span
                  className={`hidden font-mono text-[10px] transition-opacity sm:inline ${
                    isSelected ? "opacity-90" : "opacity-0 group-hover:opacity-60"
                  }`}
                >
                  {mod.latency}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right column: recessed metallic viewport displaying active connected module */}
        <div className="relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[20px] border border-black/[0.07] bg-black/[0.025] p-5 sm:rounded-[24px] sm:p-8 lg:col-span-7 dark:border-white/[0.09] dark:bg-gradient-to-b dark:from-[#16161a] dark:to-[#0a0a0c]">
          {/* Subtle architectural crosshair grid */}
          <div className="bg-titanium-grid pointer-events-none absolute inset-0 opacity-75 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]" />
          {/* Soft overhead metallic rim reflection */}
          <div className="pointer-events-none absolute -top-24 left-1/2 h-44 w-72 -translate-x-1/2 rounded-full bg-white/[0.08] blur-3xl" />

          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full flex-col justify-between gap-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-black/10 bg-black/[0.04] text-[#1d1d1f] shadow-sm dark:border-white/18 dark:bg-white/[0.09] dark:text-[#f5f5f7] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
                <ActiveIcon className="h-5 w-5" />
              </div>
              <span className="font-mono text-xs tracking-[0.2em] text-[#86868b]">
                MODULE {active.index}
              </span>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#86868b]">
                {active.spec}
              </p>
              <h3 className="titanium-text mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                {active.label}
              </h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#515154] dark:text-[#a1a1a6]">
                {active.summary}
              </p>
            </div>

            {/* Connection telemetry rail */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.07] pt-5 dark:border-white/[0.08]">
              <div className="flex items-center gap-2 text-[11px] font-medium text-[#515154] dark:text-[#a1a1a6]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1d1d1f] dark:bg-white" />
                <span>Connected to OnSet Core API</span>
                <span className="text-[#86868b]">·</span>
                <span className="font-mono text-[#1d1d1f] dark:text-[#f5f5f7]">{active.latency}</span>
              </div>
              <a
                href="#services"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d1d1f] transition-opacity hover:opacity-70 dark:text-[#f5f5f7]"
              >
                Explore
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </TiltCard>
  );
}
