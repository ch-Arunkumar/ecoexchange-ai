import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Recycle, Menu, X, ArrowRight, LogIn } from 'lucide-react';
import { NAV_ITEMS } from '@/constants/navigation';
import { Button } from '@/components/ui/Button';
import { Container } from '@/layout/Container';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const location = useLocation();

  // Scroll detection (> 50px)
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white shadow-md border-b border-[#E5E7EB] py-3.5'
          : 'bg-transparent backdrop-blur-xs py-5'
      }`}
    >
      <Container>
        <div className="flex items-center justify-between">
          {/* Logo on the Left */}
          <NavLink to="/" className="flex items-center gap-2.5 group focus:outline-none focus:ring-2 focus:ring-[#2563EB] rounded-xl p-1">
            <div className="w-10 h-10 rounded-xl bg-[#0F172A] flex items-center justify-center text-white transition-transform group-hover:scale-105 shadow-xs">
              <Recycle className="w-5 h-5 text-[#22C55E]" />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-bold text-lg text-[#0F172A] leading-tight tracking-tight">
                Eco<span className="text-[#2563EB]">Exchange</span> <span className="text-[#22C55E] font-semibold text-xs bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">AI</span>
              </span>
              <span className="text-[10px] font-medium tracking-widest text-[#6B7280] uppercase">
                Industrial Waste Exchange
              </span>
            </div>
          </NavLink>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                className={({ isActive }) =>
                  `relative py-1 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#2563EB] rounded-md px-1 group ${
                    isActive ? 'text-[#2563EB] font-semibold' : 'text-[#6B7280] hover:text-[#0F172A]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {/* Hover Underline & Active State */}
                    <span
                      className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#2563EB] rounded-full transition-transform duration-200 origin-left ${
                        isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Side Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<LogIn className="w-4 h-4" />}
              className="text-[#0F172A] hover:bg-slate-100 focus:ring-2 focus:ring-slate-400"
            >
              Login
            </Button>
            <Button
              variant="accent-green"
              size="sm"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="bg-[#22C55E] hover:bg-[#16A34A] text-white shadow-sm focus:ring-2 focus:ring-[#22C55E]"
            >
              Get Started
            </Button>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2.5 text-[#0F172A] hover:bg-slate-100 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </Container>

      {/* Mobile Full-Screen Slide-Down Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="md:hidden bg-white border-b border-[#E5E7EB] shadow-xl overflow-hidden"
          >
            <Container className="py-6 flex flex-col gap-6">
              <nav className="flex flex-col gap-3">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium transition-all ${
                        isActive
                          ? 'bg-blue-50 text-[#2563EB] font-semibold border border-blue-100'
                          : 'text-[#111827] hover:bg-slate-50 hover:text-[#0F172A]'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-4 h-4 text-[#6B7280]" />
                  </NavLink>
                ))}
              </nav>

              <div className="pt-4 border-t border-[#E5E7EB] flex flex-col gap-3">
                <Button
                  variant="ghost"
                  size="md"
                  leftIcon={<LogIn className="w-4 h-4" />}
                  className="w-full justify-center text-[#0F172A] bg-slate-50 border border-slate-200"
                >
                  Login
                </Button>
                <Button
                  variant="accent-green"
                  size="md"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  className="w-full justify-center bg-[#22C55E] hover:bg-[#16A34A] text-white"
                >
                  Get Started
                </Button>
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
