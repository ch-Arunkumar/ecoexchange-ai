import React from 'react';

export const AuthCard = ({ children, className = '' }) => {
  return (
    <div
      className={`w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 shadow-2xl rounded-3xl p-6 sm:p-10 transition-colors duration-300 ${className}`}
    >
      {children}
    </div>
  );
};

export default AuthCard;
