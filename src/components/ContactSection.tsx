"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  Send,
  AlertCircle,
  ArrowUpRight,
  Zap,
} from "lucide-react";
import { Magnetic } from "@/components/TitaniumPrimitives";
import { Reveal3D, ScrollTiltFrame, WordReveal3D } from "@/components/Scroll3D";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { buildWhatsAppUrl } from "@/lib/utils";
import type { IndustrySolution, ServiceItem, SiteContent } from "@/types";

const BUDGET_OPTIONS = [
  "Under $2,500",
  "$2,500 – $5,000",
  "$5,000 – $15,000",
  "$15,000 – $30,000",
  "$30,000+",
  "Not sure yet",
];

export function ContactSection({
  content,
  services,
  industries,
  prefillIndustry,
  prefillService,
}: {
  content: SiteContent;
  services: ServiceItem[];
  industries: IndustrySolution[];
  prefillIndustry?: string;
  prefillService?: string;
}) {
  const [form, setForm] = useState({
    fullName: "",
    companyName: "",
    email: "",
    phone: "",
    industry: industries[0]?.name || "Healthcare",
    solutionType: services[0]?.title || "Website Development",
    description: "",
    budget: "$5,000 – $15,000",
    preferredContact: "WhatsApp" as "Email" | "Phone" | "WhatsApp",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedRef, setSubmittedRef] = useState<{
    id: string;
    name: string;
    solutionType: string;
  } | null>(null);

  useEffect(() => {
    if (prefillIndustry) setForm((prev) => ({ ...prev, industry: prefillIndustry }));
  }, [prefillIndustry]);

  useEffect(() => {
    if (prefillService) setForm((prev) => ({ ...prev, solutionType: prefillService }));
  }, [prefillService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please review your enquiry details and try again.");
        setSubmitting(false);
        return;
      }

      setSubmittedRef({
        id: data.enquiry?.id || "ENQ-NEW",
        name: form.fullName,
        solutionType: form.solutionType,
      });
      setForm({
        fullName: "",
        companyName: "",
        email: "",
        phone: "",
        industry: industries[0]?.name || "Healthcare",
        solutionType: services[0]?.title || "Website Development",
        description: "",
        budget: "$5,000 – $15,000",
        preferredContact: "WhatsApp",
      });
    } catch {
      setError("Network error while sending your enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-black/[0.1] bg-black/[0.025] px-4 py-3 text-sm text-[#1d1d1f] placeholder:text-[#86868b] outline-none transition-all focus:border-[#1d1d1f] focus:bg-white dark:border-white/[0.1] dark:bg-white/[0.035] dark:text-[#f5f5f7] dark:placeholder:text-[#6e6e73] dark:focus:border-white/40 dark:focus:bg-white/[0.06]";
  const labelCls = "mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#6e6e73] dark:text-[#86868b]";

  return (
    <section id="contact" className="band-graphite relative scroll-mt-20 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-[#86868b]">
            Initiate
          </p>
          <h2 className="mt-4 text-[clamp(2.5rem,5.8vw,4.8rem)] font-semibold leading-[1.02] tracking-[-0.042em]">
            <WordReveal3D text={content.contactHeadline} align="left" wordClassName="titanium-text" />
          </h2>
          <Reveal3D delay={0.12} rotateX={8} y={20} scale={0.96}>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#515154] sm:text-base dark:text-[#a1a1a6]">
              {content.contactSubheading}
            </p>
          </Reveal3D>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          {/* Expanding 3D Enquiry Panel */}
          <ScrollTiltFrame rotateFrom={10} scaleFrom={0.93} yFrom={30} className="lg:col-span-7">
            <div className="titanium-panel rounded-[32px] p-6 sm:p-10">
              {submittedRef ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-12 text-center"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-black/10 bg-black/[0.04] dark:border-white/20 dark:bg-white/[0.08]">
                    <CheckCircle2 className="h-7 w-7 text-[#1d1d1f] dark:text-white" />
                  </div>
                  <h3 className="titanium-text mt-6 text-3xl font-semibold tracking-[-0.03em]">
                    Received, {submittedRef.name}.
                  </h3>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#515154] dark:text-[#a1a1a6]">
                    Your enquiry for <strong className="text-[#1d1d1f] dark:text-white">{submittedRef.solutionType}</strong> has been logged. Our team responds within one business day.
                  </p>
                  <p className="mt-5 inline-flex items-center rounded-full border border-black/10 px-4 py-1.5 font-mono text-xs text-[#515154] dark:border-white/15 dark:text-[#d1d1d6]">
                    REF · {submittedRef.id}
                  </p>

                  <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                    <a
                      href={buildWhatsAppUrl(
                        content.whatsappNumber,
                        `Hello OnSet Solutions! I submitted project enquiry ${submittedRef.id} for ${submittedRef.solutionType}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-[#062413] hover:bg-[#2ee072]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      Continue on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="btn-graphite rounded-full px-6 py-3 text-sm font-semibold"
                    >
                      New Enquiry
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {error && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-[#1d1d1f] dark:text-[#f5f5f7]">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="fullName" className={labelCls}>Full Name *</label>
                      <input
                        id="fullName"
                        type="text"
                        required
                        placeholder="Aarav Sharma"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label htmlFor="companyName" className={labelCls}>Business / Company Name</label>
                      <input
                        id="companyName"
                        type="text"
                        placeholder="Your Organization"
                        value={form.companyName}
                        onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="email" className={labelCls}>Email Address *</label>
                      <input
                        id="email"
                        type="email"
                        required
                        placeholder="you@company.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label htmlFor="phone" className={labelCls}>Phone Number *</label>
                      <input
                        id="phone"
                        type="tel"
                        required
                        placeholder="+91 94960 53728"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="industry" className={labelCls}>Industry *</label>
                      <select
                        id="industry"
                        value={form.industry}
                        onChange={(e) => setForm({ ...form, industry: e.target.value })}
                        className={`${inputCls} dark:[color-scheme:dark]`}
                      >
                        {industries.map((ind) => (
                          <option key={ind.id} value={ind.name}>{ind.name}</option>
                        ))}
                        <option value="Other">Other Industry</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="solutionType" className={labelCls}>Type of Solution *</label>
                      <select
                        id="solutionType"
                        value={form.solutionType}
                        onChange={(e) => setForm({ ...form, solutionType: e.target.value })}
                        className={`${inputCls} dark:[color-scheme:dark]`}
                      >
                        {services.map((srv) => (
                          <option key={srv.id} value={srv.title}>{srv.title}</option>
                        ))}
                        <option value="Full Digital Transformation">Full Digital Transformation</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="budget" className={labelCls}>Estimated Budget *</label>
                      <select
                        id="budget"
                        value={form.budget}
                        onChange={(e) => setForm({ ...form, budget: e.target.value })}
                        className={`${inputCls} dark:[color-scheme:dark]`}
                      >
                        {BUDGET_OPTIONS.map((b) => (
                          <option key={b} value={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <span className={labelCls}>Preferred Contact *</span>
                      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-black/[0.08] bg-black/[0.025] p-1 dark:border-white/[0.1] dark:bg-white/[0.03]">
                        {(["WhatsApp", "Email", "Phone"] as const).map((method) => {
                          const active = form.preferredContact === method;
                          return (
                            <button
                              key={method}
                              type="button"
                              onClick={() => setForm({ ...form, preferredContact: method })}
                              className={`rounded-lg py-2 text-xs font-medium transition-all ${
                                active
                                  ? "bg-[#1d1d1f] text-white dark:bg-[#f5f5f7] dark:text-[#09090b]"
                                  : "text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white"
                              }`}
                            >
                              {method}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="description" className={labelCls}>Project Description *</label>
                    <textarea
                      id="description"
                      required
                      rows={4}
                      placeholder="Outline your vision, core features, or operational challenge..."
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className={`${inputCls} resize-none`}
                    />
                  </div>

                  <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                    <Magnetic strength={0.14} className="flex-1">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-titanium inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold disabled:opacity-60"
                      >
                        {submitting ? "Submitting..." : "Submit Project Enquiry"}
                        <Send className="h-4 w-4" />
                      </button>
                    </Magnetic>

                    <a
                      href={buildWhatsAppUrl(content.whatsappNumber, content.whatsappDefaultMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-[#062413] transition-colors hover:bg-[#2ee072]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      WhatsApp
                    </a>
                  </div>
                </form>
              )}
            </div>
          </ScrollTiltFrame>

          {/* Direct Contact Only (Map & Address removed per request) */}
          <Reveal3D delay={0.12} rotateX={10} z={-40} scale={0.97} className="flex flex-col gap-6 lg:col-span-5">
            <div className="titanium-panel rounded-[32px] p-7 sm:p-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#86868b]">
                Direct Channels
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                Connect directly
              </h3>
              <p className="mt-2 text-sm text-[#6e6e73] dark:text-[#86868b]">
                Reach our team on WhatsApp, phone, or email for a quick project walkthrough.
              </p>

              <div className="mt-7 space-y-3.5">
                <a
                  href={buildWhatsAppUrl(content.whatsappNumber, content.whatsappDefaultMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3.5 rounded-2xl border border-[#25D366]/30 bg-[#25D366]/[0.08] p-4 transition-colors hover:bg-[#25D366]/[0.15]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-[#062413]">
                      <WhatsAppIcon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#515154] dark:text-[#a1a1a6]">
                        WhatsApp
                      </p>
                      <p className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {content.phone}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#25D366] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                <a
                  href={`mailto:${content.email}`}
                  className="group flex items-center justify-between gap-3.5 rounded-2xl border border-black/[0.08] bg-black/[0.025] p-4 transition-colors hover:border-black/20 dark:border-white/[0.09] dark:bg-white/[0.03] dark:hover:border-white/25"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 bg-black/[0.04] dark:border-white/14 dark:bg-white/[0.06]">
                      <Mail className="h-4 w-4 text-[#1d1d1f] dark:text-[#f5f5f7]" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#86868b]">
                        Email
                      </p>
                      <p className="truncate text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {content.email}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#86868b] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                <a
                  href={`tel:${content.phone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-black/[0.08] bg-black/[0.025] p-4 transition-colors hover:border-black/20 dark:border-white/[0.09] dark:bg-white/[0.03] dark:hover:border-white/25"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 bg-black/[0.04] dark:border-white/14 dark:bg-white/[0.06]">
                    <Phone className="h-4 w-4 text-[#1d1d1f] dark:text-[#f5f5f7]" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#86868b]">
                      Phone
                    </p>
                    <p className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                      {content.phone}
                    </p>
                  </div>
                </a>

                <div className="flex items-center gap-2 px-1 pt-2 text-xs text-[#86868b]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{content.officeHours}</span>
                </div>
              </div>
            </div>

            <div className="titanium-panel flex flex-1 flex-col justify-between rounded-[32px] p-7 sm:p-8">
              <div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-black/[0.04] dark:border-white/14 dark:bg-white/[0.06]">
                  <Zap className="h-4 w-4 text-[#1d1d1f] dark:text-[#f5f5f7]" />
                </div>
                <h4 className="mt-5 text-lg font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                  Working remotely across businesses &amp; institutions
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#6e6e73] dark:text-[#86868b]">
                  From discovery calls and interactive prototypes to launch and ongoing support, we collaborate smoothly with clients everywhere.
                </p>
              </div>
              <div className="mt-6 border-t border-black/[0.06] pt-5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#86868b] dark:border-white/[0.08]">
                Avg. reply time · Under 2 hours
              </div>
            </div>
          </Reveal3D>
        </div>
      </div>
    </section>
  );
}
