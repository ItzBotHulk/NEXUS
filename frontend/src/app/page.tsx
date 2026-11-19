import { LandingNavbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { MarqueeRibbon } from "@/components/landing/MarqueeRibbon";
import { BattlePreview } from "@/components/landing/BattlePreview";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { ManifestoSection } from "@/components/landing/ManifestoSection";
import { LandingFooter } from "@/components/landing/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-canvas text-editorial-white selection:bg-volt selection:text-canvas">
      <LandingNavbar />
      <main>
        <HeroSection />
        <MarqueeRibbon />
        <BattlePreview />
        <FeatureGrid />
        <ManifestoSection />
        <MarqueeRibbon />
      </main>
      <LandingFooter />
    </div>
  );
}
