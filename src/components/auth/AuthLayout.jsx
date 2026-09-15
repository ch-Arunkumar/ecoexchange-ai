import React from 'react';
import { motion } from 'framer-motion';
import { AuthBanner } from './AuthBanner';
import { AuthCard } from './AuthCard';
import { ThemeToggle } from '@/components/common/ThemeToggle';

export const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen w-full bg-[#FAFAFA] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4 sm:p-6 md:p-8 transition-colors duration-300 relative overflow-hidden">
      {/* Top right theme toggle for mobile & general quick switch */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Side Branding Banner */}
        <div className="lg:col-span-6 w-full">
          <AuthBanner />
        </div>

        {/* Right Side Form Card */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="lg:col-span-6 w-full max-w-xl mx-auto"
        >
          <AuthCard>
            {(title || subtitle) && (
              <div className="mb-6 text-center sm:text-left">
                {title && (
                  <h1 className="text-2xl sm:text-3xl font-bold font-heading text-slate-900 dark:text-white tracking-tight">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>
            )}
            {children}
          </AuthCard>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;
