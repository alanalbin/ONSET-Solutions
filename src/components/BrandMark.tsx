import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  priority?: boolean;
}

/**
 * Displays the exact uploaded OnSet Solution — Creative Agency wordmark logo
 * as tightly cropped, anti-aliased, transparent-background Retina PNGs (1266x541, 2.34:1).
 */
export function BrandLogo({ className = "h-[60px] w-auto", priority = false }: BrandLogoProps) {
  return (
    <span className="inline-flex shrink-0 items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/onset-logo-dark.png"
        alt="OnSet Solution Creative Agency"
        width={1266}
        height={541}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        className={cn(
          "block dark:hidden select-none object-contain",
          className
        )}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/onset-logo-light.png"
        alt="OnSet Solution Creative Agency"
        width={1266}
        height={541}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        className={cn(
          "hidden dark:block select-none object-contain",
          className
        )}
      />
    </span>
  );
}

/**
 * Compact monochrome hardware glyph for tiny UI badges (never shrinks the full wordmark).
 */
export function BrandMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="9"
        className="fill-black/[0.05] stroke-black/15 dark:fill-white/[0.07] dark:stroke-white/20"
        strokeWidth="1.2"
      />
      <circle
        cx="16"
        cy="16"
        r="7"
        className="stroke-[#1d1d1f] dark:stroke-[#f5f5f7]"
        strokeWidth="2"
      />
      <circle cx="16" cy="16" r="2" className="fill-[#1d1d1f] dark:fill-[#f5f5f7]" />
    </svg>
  );
}
