import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Upload,
  Sparkles,
  ShoppingBag,
  Handshake,
  MessageSquare,
  BarChart3,
  Bell,
  Building2,
  FileText,
} from 'lucide-react';
import TourStep from './TourStep';

const tourSteps = [
  {
    id: 1,
    title: 'Dashboard Overview',
    icon: LayoutDashboard,
    description: 'Welcome to your main command center! Monitor active waste streams, monthly revenue, carbon offset metrics, and quick action cards in real-time.',
  },
  {
    id: 2,
    title: 'Upload Waste Inventory',
    icon: Upload,
    description: 'Easily publish industrial byproducts. Define purity percentages, weight in tons, upload lab certificates, and set your target pricing.',
  },
  {
    id: 3,
    title: 'AI Matching & Similarity Graph',
    icon: Sparkles,
    description: 'Our vector graph engine compares secondary scrap specifications against furnace melt requirements to find high-purity compatible buyers.',
  },
  {
    id: 4,
    title: 'Secondary Material Marketplace',
    icon: ShoppingBag,
    description: 'Search verified industrial listings across North America & EU. Filter by distance, purity grade, carbon savings, and submit direct purchase requests.',
  },
  {
    id: 5,
    title: 'Deal Management & Escrow Vault',
    icon: Handshake,
    description: 'Track multi-stage transaction escrow. Buyer funds are locked in the vault and released automatically once weighing bridge receipts are verified.',
  },
  {
    id: 6,
    title: 'Real-Time Deal Messaging',
    icon: MessageSquare,
    description: 'Negotiate price, arrange freight pickup schedules, and send automated platform offer cards directly with verified counterparties.',
  },
  {
    id: 7,
    title: 'Analytics & Carbon Auditing',
    icon: BarChart3,
    description: 'Visualize CO2e greenhouse gas reduction, landfill diversion tonnage, and circular economy performance stats with downloadable executive reports.',
  },
  {
    id: 8,
    title: 'Notifications & Activity Center',
    icon: Bell,
    description: 'Stay alerted on escrow deposits, buyer offer acceptances, shipment arrivals, and high-confidence AI recommendation matches.',
  },
  {
    id: 9,
    title: 'Verified Company Profiles',
    icon: Building2,
    description: 'Review corporate KYC records, ISO 14001 certifications, facility photos, and audited customer reviews before entering transactions.',
  },
  {
    id: 10,
    title: 'Executive ESG Reports',
    icon: FileText,
    description: 'Generate official ISO 14064 compliant sustainability reports and transaction summaries for corporate compliance and investor relations.',
  },
];

export const ProductTour = ({ onFinish, onSkip }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const handleNext = () => {
    if (currentStepIndex < tourSteps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      onFinish();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dimmed Background Overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onSkip}
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
      />

      <TourStep
        step={tourSteps[currentStepIndex]}
        stepIndex={currentStepIndex}
        totalSteps={tourSteps.length}
        onNext={handleNext}
        onPrev={handlePrev}
        onSkip={onSkip}
        onFinish={onFinish}
      />
    </div>
  );
};

export default ProductTour;
