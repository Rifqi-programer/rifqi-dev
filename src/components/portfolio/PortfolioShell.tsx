"use client";

import { useEffect, useState } from "react";
import Navbar from "./Navbar";
import ScrollProgress from "./ScrollProgress";
import HeroSection from "./HeroSection";
import MarqueeTicker from "./MarqueeTicker";
import ProjectsSection from "./ProjectsSection";
import JourneySection from "./JourneySection";
import ContactFooter from "./ContactFooter";

export default function PortfolioShell() {
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [phoneHighlighted, setPhoneHighlighted] = useState(false);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (!window.location.hash) {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
  }, []);

  useEffect(() => {
    if (!phoneHighlighted) return;
    const timer = window.setTimeout(() => setPhoneHighlighted(false), 1400);
    return () => window.clearTimeout(timer);
  }, [phoneHighlighted]);

  const handleOpenMobileApp = (appId: string) => {
    setSelectedAppId(appId);
    setPhoneHighlighted(true);
    const phone = document.getElementById("hero-phone");
    if (phone) {
      window.requestAnimationFrame(() => {
        const rect = phone.getBoundingClientRect();
        const isCompact = window.innerWidth < 1024;
        const topOffset = isCompact ? 84 : 104;
        const targetTop = Math.max(0, rect.top + window.scrollY - topOffset);
        window.scrollTo({ top: targetTop, behavior: "smooth" });
      });
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-between overflow-x-clip bg-canvas">
      <ScrollProgress />
      <Navbar />
      <main className="flex-1">
        <HeroSection
          selectedAppId={selectedAppId}
          onSelectApp={setSelectedAppId}
          phoneHighlighted={phoneHighlighted}
        />
        <MarqueeTicker />
        <ProjectsSection onOpenMobileApp={handleOpenMobileApp} />
        <JourneySection />
      </main>
      <ContactFooter />
    </div>
  );
}
