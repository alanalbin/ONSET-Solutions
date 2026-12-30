"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertCircle, ArrowLeft, Lock, LogIn, Moon, Sun } from "lucide-react";
import { BrandLogo } from "@/components/BrandMark";
import { Magnetic } from "@/components/TitaniumPrimitives";
import { useTheme } from "@/components/ThemeProvider";

export function AdminLoginClient() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  };

  return (
    <div className="band-obsidian relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      <div className="bg-titanium-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-white/[0.06] blur-[120px]" />

      <div className="absolute top-6 right-6 left-6 flex items-center justify-between">
        <Link
          href="/"
          className="btn-graphite inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Site
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="btn-graphite flex h-9 w-9 items-center justify-center rounded-full"
        >
          {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="titanium-panel relative w-full max-w-md rounded-[32px] p-8 sm:p-10"
      >
        <div className="flex flex-col items-center text-center">
          <BrandLogo className="h-[68px] w-auto" />
          <h1 className="titanium-text mt-6 text-2xl font-semibold tracking-[-0.03em]">
            Admin Suite
          </h1>
          <p className="mt-1.5 text-sm text-[#6e6e73] dark:text-[#86868b]">
            Sign in to manage enquiries, portfolio, services, and site content.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-xs font-medium">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-[#86868b]">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@onsetsolutions.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-black/[0.1] bg-black/[0.025] px-4 py-3 text-sm text-[#1d1d1f] outline-none focus:border-[#1d1d1f] dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-white dark:focus:border-white/40"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-[#86868b]">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-black/[0.1] bg-black/[0.025] px-4 py-3 text-sm text-[#1d1d1f] outline-none focus:border-[#1d1d1f] dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-white dark:focus:border-white/40"
            />
          </div>

          <Magnetic strength={0.14} className="w-full pt-2">
            <button
              type="submit"
              disabled={loading}
              className="btn-titanium inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold disabled:opacity-60"
            >
              {loading ? "Signing In..." : "Sign In"}
              <LogIn className="h-4 w-4" />
            </button>
          </Magnetic>
        </form>

        <div className="mt-7 flex items-center justify-center gap-2 text-[11px] text-[#86868b]">
          <Lock className="h-3.5 w-3.5" />
          <span>Protected session · Credentials via .env.local</span>
        </div>
      </motion.div>
    </div>
  );
}
