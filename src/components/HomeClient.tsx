"use client";

import React, { useState } from "react";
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

export function HomeClient({ initialData }: { initialData: PublicSitePayload }) {
  const { content, services, industries, projects } = initialData;
  const [prefillIndustry, setPrefillIndustry] = useState<string | undefined>();
  const [prefillService, setPrefillService] = useState<string | undefined>();

  return (
    <SmoothScrollProvider>
    <div className="relative min-h-screen overflow-x-clip">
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
    </SmoothScrollProvider>
  );
}
