import React from 'react';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export const LoadingScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAFAFA]">
      <LoadingSpinner size="lg" />
      <p className="mt-4 text-sm font-medium text-[#6B7280] tracking-wide animate-pulse">
        Initializing EcoExchange Platform...
      </p>
    </div>
  );
};
