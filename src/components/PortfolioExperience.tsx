"use client";

import { useState } from "react";
import { usePortfolioAnalytics } from "@/hooks/usePortfolioAnalytics";
import { useDiscordPresence } from "@/hooks/useDiscordPresence";
import { SceneTransitionProvider } from "./SceneTransitionProvider";
import { GlobalScrollTelemetry } from "./ScrollMotionSystem";
import { CinematicPreloader } from "./CinematicPreloader";
import { StarfieldBackground } from "./StarfieldBackground";
import { FloatingNavbar } from "./FloatingNavbar";
import { HeroStage } from "./HeroStage";
import { AboutSpotlightSection } from "./AboutSpotlightSection";
import { JourneyAndFoldersSection } from "./JourneyAndFoldersSection";
import { PortfolioShowcaseSection } from "./PortfolioShowcaseSection";
import { PolaroidGallerySection } from "./PolaroidGallerySection";
import { MusicVinylSection } from "./MusicVinylSection";
import { ContactGuestbookSection } from "./ContactGuestbookSection";
import { Footer } from "./Footer";

export function PortfolioExperience() {
  const analytics = usePortfolioAnalytics();
  const discord = useDiscordPresence();
  const [portfolioTab, setPortfolioTab] = useState<"projects" | "skills">(
    "projects"
  );

  return (
    <SceneTransitionProvider>
      <GlobalScrollTelemetry />
      <CinematicPreloader />
      <StarfieldBackground />
      <FloatingNavbar liveViewers={analytics.liveViewers} />

      <main className="relative z-10">
        <HeroStage analytics={analytics} discord={discord} />
        <AboutSpotlightSection analytics={analytics} discord={discord} />
        <JourneyAndFoldersSection onSelectPortfolioTab={setPortfolioTab} />

        {/* Architectural Light Editorial Zone */}
        <div id="editorial-light-zone">
          <PortfolioShowcaseSection
            activeTab={portfolioTab}
            onTabChange={setPortfolioTab}
          />
          <PolaroidGallerySection />
        </div>

        <MusicVinylSection liveSpotify={discord.spotify} />
        <ContactGuestbookSection />
      </main>

      <Footer />
    </SceneTransitionProvider>
  );
}
