import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import WelcomeScreen from '@/components/onboarding/WelcomeScreen';
import RoleSelection from '@/components/onboarding/RoleSelection';
import ProductTour from '@/components/onboarding/ProductTour';
import CompletionScreen from '@/components/onboarding/CompletionScreen';

export const Onboarding = () => {
  const [phase, setPhase] = useState('welcome'); // welcome | roles | tour | completion
  const [selectedRole, setSelectedRole] = useState('manufacturer');

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col justify-center py-8 px-4">
      <Helmet>
        <title>Platform Onboarding & Product Tour | EcoExchange AI</title>
        <meta
          name="description"
          content="Interactive guided onboarding experience and 10-step product tour for EcoExchange AI."
        />
      </Helmet>

      {phase === 'welcome' && (
        <WelcomeScreen
          onStartTour={() => setPhase('roles')}
          onSkip={() => setPhase('completion')}
        />
      )}

      {phase === 'roles' && (
        <RoleSelection
          selectedRole={selectedRole}
          onSelectRole={setSelectedRole}
          onContinue={() => setPhase('tour')}
        />
      )}

      {phase === 'tour' && (
        <ProductTour
          onFinish={() => setPhase('completion')}
          onSkip={() => setPhase('completion')}
        />
      )}

      {phase === 'completion' && <CompletionScreen />}
    </div>
  );
};

export default Onboarding;
