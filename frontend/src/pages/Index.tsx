import { predict } from "@/lib/api";
import { useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import LoadingScreen from "@/components/LoadingScreen";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import StatsSection from "@/components/StatsSection";
import ArchitectureSection from "@/components/ArchitectureSection";
import ThreatMapSection from "@/components/ThreatMapSection";
import CodeSection from "@/components/CodeSection";
import FooterSection from "@/components/FooterSection";

const Index = () => {
  const [loading, setLoading] = useState(true);
  const handleComplete = useCallback(() => setLoading(false), []);

  return (
    <>
      <CustomCursor />
      <AnimatePresence mode="wait">
        {loading && <LoadingScreen onComplete={handleComplete} />}
      </AnimatePresence>

      {!loading && (
        <div className="bg-background min-h-screen overflow-x-hidden">
          <Navbar />
          <HeroSection />
          <FeaturesSection />
          <StatsSection />
          <ArchitectureSection />
          <ThreatMapSection />
          <CodeSection />
          <FooterSection />
        </div>
      )}
    </>
  );
};

export default Index;
