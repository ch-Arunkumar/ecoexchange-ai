import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { Sparkles, Factory, Cpu, Leaf, ShieldCheck, MapPin, IndianRupee, TrendingUp, CheckCircle2, LogIn, UserPlus } from 'lucide-react';
import { Container } from '@/layout/Container';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Link } from 'react-router-dom';

export const Hero: React.FC = () => {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1,
      },
    },
  };

  const fadeUpVariant: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  };

  const dashboardFloat: Variants = {
    animate: {
      y: [0, -8, 0],
      transition: {
        duration: 5,
        repeat: Infinity,
        repeatType: 'reverse',
        ease: 'easeInOut',
      },
    },
  };

  return (
    <section className="relative w-full min-h-[92vh] flex items-center bg-gradient-to-b from-slate-50 via-white to-slate-100/80 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 pt-28 pb-20 lg:pt-36 lg:pb-28 overflow-hidden transition-colors duration-300">
      {/* Background Subtle Glows */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-emerald-500/10 dark:bg-emerald-500/15 rounded-full blur-3xl" />
        <div className="absolute top-[20%] right-[-5%] w-[550px] h-[550px] bg-blue-600/10 dark:bg-blue-600/15 rounded-full blur-3xl" />
        <div 
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06]"
          style={{
            backgroundImage: `radial-gradient(#0F172A 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      <Container className="relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center"
        >
          {/* LEFT SIDE (7 Columns) */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Badge */}
            <motion.div variants={fadeUpVariant} className="mb-6">
              <Badge variant="green" className="py-2 px-4 gap-2 text-xs font-semibold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80 shadow-xs">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                <span>AI-Powered Circular Economy Platform</span>
              </Badge>
            </motion.div>

            {/* Main Heading */}
            <motion.h1
              variants={fadeUpVariant}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold font-heading text-slate-900 dark:text-white leading-[1.12] tracking-tight mb-6"
            >
              Transform <br />
              Industrial Waste into <br />
              <span className="text-emerald-600 dark:text-emerald-400 relative inline-block">
                Valuable Resources
              </span>
            </motion.h1>

            {/* Subheading Paragraph */}
            <motion.p
              variants={fadeUpVariant}
              className="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-normal leading-relaxed max-w-2xl mb-8"
            >
              Use Artificial Intelligence to intelligently connect manufacturers with industries that can reuse industrial waste, reducing environmental impact and maximizing resource efficiency.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={fadeUpVariant}
              className="flex flex-wrap items-center gap-4 mb-10 w-full sm:w-auto"
            >
              <Link to="/select-role" className="w-full sm:w-auto">
                <Button
                  variant="accent-green"
                  size="lg"
                  leftIcon={<UserPlus className="w-5 h-5" />}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:shadow-lg px-7 py-3.5 text-sm sm:text-base w-full sm:w-auto justify-center rounded-2xl"
                >
                  Create Account
                </Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  leftIcon={<LogIn className="w-5 h-5" />}
                  className="border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 px-7 py-3.5 text-sm sm:text-base w-full sm:w-auto justify-center rounded-2xl"
                >
                  Login
                </Button>
              </Link>
            </motion.div>

            {/* Trust Indicator */}
            <motion.div
              variants={fadeUpVariant}
              className="pt-6 border-t border-slate-200 dark:border-slate-800/80 w-full flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Trusted by Manufacturers & Recycling Partners</span>
              </div>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> ISO 14001 Compliant</span>
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Real-time Matching</span>
              </div>
            </motion.div>
          </div>

          {/* RIGHT SIDE (5 Columns) — Glass Dashboard Preview */}
          <div className="lg:col-span-5 relative w-full flex justify-center">
            <motion.div
              variants={dashboardFloat}
              animate="animate"
              className="w-full max-w-lg"
            >
              <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xl relative">
                {/* Header Bar */}
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-400" />
                    <span className="w-3 h-3 rounded-full bg-amber-400" />
                    <span className="w-3 h-3 rounded-full bg-emerald-400" />
                  </div>
                  <div className="text-[11px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                    EcoExchange AI Workspace
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  {/* Card 1: Waste Listing */}
                  <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-900 dark:text-white shadow-xs">
                        <Factory className="w-5 h-5 text-slate-700 dark:text-slate-200" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">Waste Listing</span>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white font-heading">Steel Scrap</h4>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">12 Tons</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-0.5 justify-end">
                        <MapPin className="w-3 h-3 text-slate-400" /> Hyderabad
                      </span>
                    </div>
                  </div>

                  {/* Connecting Line 1 */}
                  <div className="flex items-center justify-center py-0.5">
                    <div className="w-0.5 h-5 bg-gradient-to-b from-slate-300 via-blue-500 to-emerald-400 relative">
                      <motion.div
                        animate={{ y: [0, 16, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        className="w-1.5 h-1.5 rounded-full bg-blue-600 -left-[2px] absolute shadow-xs"
                      />
                    </div>
                  </div>

                  {/* Card 2: AI Match */}
                  <div className="bg-blue-50/60 dark:bg-blue-950/40 p-4 rounded-2xl border border-blue-200/80 dark:border-blue-900/60 shadow-xs flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                        <Cpu className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">AI Recommendation</span>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white font-heading">ABC Steel Industries</h4>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block bg-emerald-600 text-white text-[11px] font-extrabold px-2 py-0.5 rounded-full mb-0.5">
                        98% Match
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Dist: 8 km</span>
                    </div>
                  </div>

                  {/* Connecting Line 2 */}
                  <div className="flex items-center justify-center py-0.5">
                    <div className="w-0.5 h-5 bg-gradient-to-b from-blue-500 via-emerald-400 to-emerald-600 relative">
                      <motion.div
                        animate={{ y: [0, 16, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear', delay: 0.5 }}
                        className="w-1.5 h-1.5 rounded-full bg-emerald-500 -left-[2px] absolute shadow-xs"
                      />
                    </div>
                  </div>

                  {/* Card 3: Impact */}
                  <div className="bg-gradient-to-r from-emerald-50/80 via-white to-emerald-50/50 dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900 p-4 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 shadow-xs">
                    <div className="flex items-center justify-between mb-2 pb-2 border-b border-emerald-100 dark:border-emerald-900/40">
                      <div className="flex items-center gap-2">
                        <Leaf className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-xs font-bold text-slate-900 dark:text-white">Realized Environmental Impact</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded-md">Verified</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center pt-1">
                      <div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Carbon Saved</span>
                        <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 font-heading">2.8 Tons</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Money Saved</span>
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white font-heading flex items-center justify-center">
                          <IndianRupee className="w-3 h-3" />42,000
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block">ESG Score</span>
                        <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 font-heading flex items-center justify-center gap-0.5">
                          <TrendingUp className="w-3 h-3" />+18%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
};

export default Hero;
