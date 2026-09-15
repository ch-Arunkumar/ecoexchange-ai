import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '@/layout/Navbar';
import { Footer } from '@/layout/Footer';
import { ScrollToTop } from '@/layout/ScrollToTop';

export const LandingLayout = () => {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-slate-950 text-[#111827] dark:text-slate-100 transition-colors duration-300">
      <ScrollToTop />
      <Navbar />
      <div className={`flex-grow ${isHome ? '' : 'pt-20'}`}>
        <Outlet />
      </div>
      <Footer />
    </div>
  );
};

export default LandingLayout;
