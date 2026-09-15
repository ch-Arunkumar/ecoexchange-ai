import React from 'react';
import { motion } from 'framer-motion';

export const FeatureHighlight = ({ children, isHighlighted }) => {
  return (
    <div className="relative">
      {isHighlighted && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute -inset-2 rounded-3xl bg-emerald-500/20 border-2 border-emerald-500 pointer-events-none z-30 ring-4 ring-emerald-500/10 shadow-2xl"
        />
      )}
      <div className={isHighlighted ? 'relative z-30' : ''}>{children}</div>
    </div>
  );
};

export default FeatureHighlight;
