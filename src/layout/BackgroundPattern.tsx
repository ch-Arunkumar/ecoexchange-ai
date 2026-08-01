import React from 'react';

export const BackgroundPattern: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Subtle Dot Grid Background Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `radial-[#0F172A] 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />
      {/* Soft Ambient Light Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-gradient-to-b from-[#2563EB0D] to-transparent blur-3xl rounded-full" />
    </div>
  );
};
