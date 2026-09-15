import React from 'react';
import { Hero } from '@/components/home/Hero';
import { StatsSection } from '@/components/home/StatsSection';
import { HowItWorks } from '@/components/home/HowItWorks';
import { AIRecommendationPreview } from '@/components/home/AIRecommendationPreview';
import { Features } from '@/components/home/Features';
import { ImpactDashboardPreview } from '@/components/home/ImpactDashboardPreview';
import { TrustedCompanies } from '@/components/home/TrustedCompanies';

export const Home = () => {
  return (
    <div className="relative w-full overflow-hidden">
      {/* 1. HERO SECTION (#FAFAFA) */}
      <Hero />

      {/* 2. LIVE IMPACT STATISTICS SECTION (White #FFFFFF) */}
      <StatsSection />

      {/* 3. HOW IT WORKS SECTION (#F8FFF9) */}
      <HowItWorks />

      {/* 4. AI RECOMMENDATION PREVIEW SECTION */}
      <AIRecommendationPreview />

      {/* 5. PLATFORM FEATURES SECTION */}
      <Features />

      {/* 6. SUSTAINABILITY IMPACT DASHBOARD PREVIEW SECTION */}
      <ImpactDashboardPreview />

      {/* 7. TRUSTED COMPANIES SECTION (White #FFFFFF) */}
      <TrustedCompanies />
    </div>
  );
};

export default Home;



