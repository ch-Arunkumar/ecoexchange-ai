import React from 'react';
import { motion } from 'framer-motion';
import { WelcomeBanner } from '@/components/manufacturer/WelcomeBanner';
import { SummaryCards } from '@/components/manufacturer/SummaryCards';
import { QuickActions } from '@/components/manufacturer/QuickActions';
import { BuyerDemandWidget } from '@/components/manufacturer/BuyerDemandWidget';
import { RecentActivity } from '@/components/manufacturer/RecentActivity';
import { ChartsSection } from '@/components/manufacturer/ChartsSection';

export const Dashboard = () => {
  return (
    <div className="space-y-8 pb-12">
      {/* 1. Welcome Banner */}
      <WelcomeBanner />

      {/* 2. Today's Summary Metrics */}
      <SummaryCards />

      {/* 3. Buyer Demand Overview Widget */}
      <BuyerDemandWidget />

      {/* 4. Quick Actions Grid */}
      <QuickActions />

      {/* 5. Real-time Charts & Analytics */}
      <ChartsSection />

      {/* 6. Recent Activity Table & Notification Center */}
      <RecentActivity />
    </div>
  );
};

export default Dashboard;
