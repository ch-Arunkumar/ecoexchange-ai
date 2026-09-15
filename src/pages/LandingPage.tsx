import React from 'react';
import { Hero } from '@/components/sections/Hero';
import { StatsSection } from '@/components/home/StatsSection';
import { HowItWorks } from '@/components/home/HowItWorks';
import { TrustedCompanies } from '@/components/home/TrustedCompanies';

export const LandingPage: React.FC = () => {
  return (
    <div className="relative w-full overflow-hidden">
      {/* 1. HERO SECTION */}
      <Hero />

      {/* 2. LIVE IMPACT STATISTICS SECTION */}
      <StatsSection />

      {/* 3. HOW IT WORKS SECTION */}
      <HowItWorks />

      {/* 4. TRUSTED COMPANIES SECTION */}
      <TrustedCompanies />
    </div>
  );
};
