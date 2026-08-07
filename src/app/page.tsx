import { LandingNavbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { BattlePreview } from "@/components/landing/BattlePreview";
import { FeatureGrid } from "@/components/landing/FeatureGrid";
import { LandingFooter } from "@/components/landing/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-slate-100 selection:bg-nexus-purple selection:text-white">
      <LandingNavbar />
      <main>
        <HeroSection />
        <BattlePreview />
        <FeatureGrid />
      </main>
      <LandingFooter />
    </div>
  );
}
