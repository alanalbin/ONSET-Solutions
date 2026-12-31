"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandMark";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { Reveal3D } from "@/components/Scroll3D";
import { buildWhatsAppUrl } from "@/lib/utils";
import type { SiteContent, ServiceItem } from "@/types";

export function Footer({
  content,
  services,
}: {
  content: SiteContent;
  services: ServiceItem[];
}) {
  const [year, setYear] = useState(2026);
  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="band-obsidian overflow-x-clip border-t border-black/[0.08] dark:border-white/[0.08]">
      <Reveal3D rotateX={12} scale={0.86} y={48} z={-80} className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center" aria-label={content.brandName}>
              <BrandLogo className="h-[64px] w-auto" />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#515154] dark:text-[#86868b]">
              {content.footerDescription}
            </p>
            <a
              href={buildWhatsAppUrl(content.whatsappNumber, content.whatsappDefaultMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-graphite mt-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
              WhatsApp · {content.phone}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#86868b]">
              Capabilities
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              {services.slice(0, 6).map((srv) => (
                <li key={srv.id}>
                  <a
                    href="#services"
                    className="text-[#515154] transition-colors hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white"
                  >
                    {srv.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#86868b]">
              Navigation
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              <li><a href="#industries" className="text-[#515154] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white">Industries</a></li>
              <li><a href="#projects" className="text-[#515154] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white">Projects</a></li>
              <li><a href="#process" className="text-[#515154] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white">Process</a></li>
              <li><a href="#contact" className="text-[#515154] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white">Contact</a></li>
              <li><Link href="/admin" className="text-[#515154] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white">Admin Suite</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#86868b]">
              Contact
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#515154] dark:text-[#a1a1a6]">
              <li>
                <a href={`mailto:${content.email}`} className="break-all hover:text-[#1d1d1f] dark:hover:text-white">
                  {content.email}
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(content.whatsappNumber, content.whatsappDefaultMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#1d1d1f] dark:hover:text-white"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                  <span>{content.phone}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-black/[0.08] pt-7 text-xs text-[#86868b] sm:flex-row dark:border-white/[0.08]">
          <p>Copyright © {year} {content.brandName}. All rights reserved.</p>
          <p>{content.officeHours}</p>
        </div>
      </Reveal3D>
    </footer>
  );
}
