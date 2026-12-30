"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { ServicesSection } from "@/components/ServicesSection";
import { IndustriesSection } from "@/components/IndustriesSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ProcessSection } from "@/components/ProcessSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import type { PublicSitePayload } from "@/types";

const ObsidianWorld3D = dynamic(
  () => import("@/components/ObsidianWorld3D").then((m) => m.ObsidianWorld3D),
  { ssr: false }
);

export function HomeClient({ initialData }: { initialData: PublicSitePayload }) {
  const { content, services, industries, projects } = initialData;
  const [prefillIndustry, setPrefillIndustry] = useState<string | undefined>();
  const [prefillService, setPrefillService] = useState<string | undefined>();

  return (
    <SmoothScrollProvider>
      <div className="relative min-h-screen">
        {/* Unified full-screen 3D Obsidian architectural world (camera journeys across all sections) */}
        <ObsidianWorld3D />
        <div className="relative z-10">
          <Navbar brandName={content.brandName} primaryLabel={content.secondaryCtaLabel} />
      <main>
        <HeroSection content={content} />
        <ServicesSection
          services={services}
          onRequestService={(serviceTitle) => setPrefillService(serviceTitle)}
        />
        <IndustriesSection
          headline={content.industriesHeadline}
          subheading={content.industriesSubheading}
          industries={industries}
          onSelectIndustry={(industryName) => setPrefillIndustry(industryName)}
        />
        <ProjectsSection
          headline={content.projectsHeadline}
          subheading={content.projectsSubheading}
          projects={projects}
          onStartSimilar={(industryName) => setPrefillIndustry(industryName)}
        />
        <ProcessSection
          headline={content.processHeadline}
          subheading={content.processSubheading}
          steps={content.processSteps}
        />
        <ContactSection
          content={content}
          services={services}
          industries={industries}
          prefillIndustry={prefillIndustry}
          prefillService={prefillService}
        />
      </main>
      <Footer content={content} services={services} />
      <WhatsAppFloat
        phone={content.whatsappNumber}
        message={content.whatsappDefaultMessage}
      />
        </div>
      </div>
    </SmoothScrollProvider>
  );
}
