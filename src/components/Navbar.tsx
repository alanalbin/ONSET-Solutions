"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Menu, Moon, Sun, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandMark";
import { Magnetic } from "@/components/TitaniumPrimitives";
import { TopScrollProgressBar } from "@/components/Scroll3D";
import { useTheme } from "@/components/ThemeProvider";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "#services", label: "Services" },
  { href: "#industries", label: "Industries" },
  { href: "#projects", label: "Projects" },
  { href: "#process", label: "Process" },
  { href: "#contact", label: "Contact" },
];

export function Navbar({
  brandName,
  primaryLabel = "Start Your Project",
}: {
  brandName: string;
  primaryLabel?: string;
}) {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 h-[84px] transition-all duration-300 lg:h-[88px]",
          scrolled
            ? "border-b border-black/[0.08] bg-[#f5f5f7]/85 backdrop-blur-2xl backdrop-saturate-150 dark:border-white/[0.09] dark:bg-[#030304]/85"
            : "border-b border-transparent bg-[#f5f5f7]/35 backdrop-blur-md dark:bg-[#030304]/45"
        )}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-5 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label={brandName}
            className="group flex shrink-0 items-center py-2 transition-opacity duration-200 hover:opacity-85"
          >
            <BrandLogo
              priority
              className="h-[52px] w-auto sm:h-[58px] lg:h-[62px]"
            />
          </Link>

          {/* Ultra-minimal Apple Pro navigation links */}
          <nav className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[13px] font-medium tracking-[-0.01em] text-[#515154] transition-colors hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="btn-graphite flex h-9 w-9 items-center justify-center rounded-full"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <Link
              href="/admin"
              title="Admin Portal"
              className="btn-graphite hidden h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium sm:inline-flex"
            >
              <Lock className="h-3 w-3 opacity-80" />
              Admin
            </Link>

            <Magnetic strength={0.18} className="hidden sm:inline-flex">
              <a
                href="#contact"
                className="btn-titanium inline-flex h-9 items-center rounded-full px-4.5 text-[12px] font-semibold tracking-[-0.01em]"
              >
                {primaryLabel}
              </a>
            </Magnetic>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="btn-graphite flex h-9 w-9 items-center justify-center rounded-full md:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <TopScrollProgressBar />
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="titanium-panel fixed inset-x-4 top-[92px] z-40 rounded-3xl p-5 md:hidden"
          >
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-[#1d1d1f] transition-colors hover:bg-black/5 dark:text-[#f5f5f7] dark:hover:bg-white/[0.06]"
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-[#515154] hover:bg-black/5 dark:text-[#a1a1a6] dark:hover:bg-white/[0.06]"
              >
                <Lock className="h-3.5 w-3.5" />
                Admin Dashboard
              </Link>
            </nav>
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="btn-titanium mt-4 flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold"
            >
              {primaryLabel}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
