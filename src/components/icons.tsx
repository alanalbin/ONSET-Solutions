"use client";

import React from "react";
import {
  Globe,
  Layers,
  Smartphone,
  Workflow,
  Palette,
  Sparkles,
  HeartPulse,
  GraduationCap,
  ShoppingBag,
  Utensils,
  Building2,
  Truck,
  Compass,
  Map,
  Code2,
  Rocket,
  ShieldCheck,
  Cpu,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  globe: Globe,
  layers: Layers,
  smartphone: Smartphone,
  workflow: Workflow,
  palette: Palette,
  sparkles: Sparkles,
  heartPulse: HeartPulse,
  graduationCap: GraduationCap,
  shoppingBag: ShoppingBag,
  utensils: Utensils,
  building2: Building2,
  truck: Truck,
  compass: Compass,
  map: Map,
  code: Code2,
  rocket: Rocket,
  shield: ShieldCheck,
  cpu: Cpu,
};

export function DynamicIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] ?? Cpu;
  return <Icon className={className} strokeWidth={1.65} />;
}

/* Monochrome Titanium surface treatments for refined consistency */
const TITANIUM_ICON_SURFACE =
  "border-black/10 bg-black/[0.04] text-[#1d1d1f] dark:border-white/14 dark:bg-gradient-to-b dark:from-white/[0.11] dark:to-white/[0.03] dark:text-[#f5f5f7] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]";

export const ACCENT_STYLES = {
  blue: { iconBg: TITANIUM_ICON_SURFACE, dot: "bg-[#1d1d1f] dark:bg-[#e5e5ea]", text: "text-[#1d1d1f] dark:text-[#e5e5ea]" },
  emerald: { iconBg: TITANIUM_ICON_SURFACE, dot: "bg-[#1d1d1f] dark:bg-[#e5e5ea]", text: "text-[#1d1d1f] dark:text-[#e5e5ea]" },
  cyan: { iconBg: TITANIUM_ICON_SURFACE, dot: "bg-[#1d1d1f] dark:bg-[#e5e5ea]", text: "text-[#1d1d1f] dark:text-[#e5e5ea]" },
  indigo: { iconBg: TITANIUM_ICON_SURFACE, dot: "bg-[#1d1d1f] dark:bg-[#e5e5ea]", text: "text-[#1d1d1f] dark:text-[#e5e5ea]" },
  violet: { iconBg: TITANIUM_ICON_SURFACE, dot: "bg-[#1d1d1f] dark:bg-[#e5e5ea]", text: "text-[#1d1d1f] dark:text-[#e5e5ea]" },
  teal: { iconBg: TITANIUM_ICON_SURFACE, dot: "bg-[#1d1d1f] dark:bg-[#e5e5ea]", text: "text-[#1d1d1f] dark:text-[#e5e5ea]" },
  amber: { iconBg: TITANIUM_ICON_SURFACE, dot: "bg-[#1d1d1f] dark:bg-[#e5e5ea]", text: "text-[#1d1d1f] dark:text-[#e5e5ea]" },
} as const;
