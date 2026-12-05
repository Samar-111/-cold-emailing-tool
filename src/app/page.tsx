"use client";

import React from "react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { StartupMarquee } from "@/components/landing/StartupMarquee";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { FeatureShowcase } from "@/components/landing/FeatureShowcase";
import { ProductComparison } from "@/components/landing/ProductComparison";
import { OutreachPipelineDemo } from "@/components/landing/OutreachPipelineDemo";
import { FAQSection } from "@/components/landing/FAQSection";
import { FinalCTA } from "@/components/landing/FinalCTA";
import { LandingFooter } from "@/components/landing/LandingFooter";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF9F7] text-zinc-900">
      <LandingNavbar />
      <main>
        <HeroSection />
        <StartupMarquee />
        <HowItWorks />
        <FeatureShowcase />
        <ProductComparison />
        <OutreachPipelineDemo />
        <FAQSection />
        <FinalCTA />
      </main>
      <LandingFooter />
    </div>
  );
}
