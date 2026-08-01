import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { ArrowRight, Sparkles, Factory, Cpu, Leaf, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Container } from '@/layout/Container';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export const Hero: React.FC = () => {
  // Framer Motion Animation Variants with strict type assertions for Framer Motion v12
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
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

  // Floating Card Animation Variants
  const floatVariant1: Variants = {
    animate: {
      y: [0, -8, 0],
      transition: {
        duration: 4,
        repeat: Infinity,
        repeatType: 'reverse',
        ease: 'easeInOut',
      },
    },
  };

  const floatVariant2: Variants = {
    animate: {
      y: [0, -12, 0],
      transition: {
        duration: 4.5,
        repeat: Infinity,
        repeatType: 'reverse',
        ease: 'easeInOut',
        delay: 0.5,
      },
    },
  };

  const floatVariant3: Variants = {
    animate: {
      y: [0, -7, 0],
      transition: {
        duration: 3.8,
        repeat: Infinity,
        repeatType: 'reverse',
        ease: 'easeInOut',
        delay: 1,
      },
    },
  };

  return (
    <section className="relative w-full overflow-hidden bg-[#FAFAFA] pt-12 pb-20 lg:pt-20 lg:pb-32">
      {/* Abstract Background Accents */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-5%] w-[450px] h-[450px] bg-[#22C55E]/10 rounded-full blur-3xl opacity-70" />
        <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] bg-[#2563EB]/10 rounded-full blur-3xl opacity-60" />
        <div 
          className="absolute inset-0 opacity-[0.03]"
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
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center"
        >
          {/* LEFT SIDE (55% / 7 Columns) */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Small Badge */}
            <motion.div variants={fadeUpVariant} className="mb-6">
              <Badge variant="green" className="py-1.5 px-3.5 gap-2 text-xs font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Sparkles className="w-3.5 h-3.5 text-[#22C55E]" />
                AI-Powered Circular Economy Platform
              </Badge>
            </motion.div>

            {/* Main Heading */}
            <motion.h1
              variants={fadeUpVariant}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold font-heading text-[#0F172A] leading-[1.15] tracking-tight mb-6"
            >
              Transform Industrial Waste into <span className="text-[#2563EB] relative inline-block">Valuable Resources</span>
            </motion.h1>

            {/* Supporting Paragraph */}
            <motion.p
              variants={fadeUpVariant}
              className="text-lg sm:text-xl text-[#6B7280] font-normal leading-relaxed max-w-2xl mb-8"
            >
              Use Artificial Intelligence to intelligently connect manufacturers with industries that can reuse industrial waste, reducing environmental impact and maximizing resource efficiency.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={fadeUpVariant}
              className="flex flex-wrap items-center gap-4 mb-10 w-full sm:w-auto"
            >
              <Button
                variant="accent-green"
                size="lg"
                rightIcon={<ArrowRight className="w-5 h-5" />}
                className="bg-[#22C55E] hover:bg-[#16A34A] text-white shadow-md hover:shadow-lg w-full sm:w-auto justify-center"
              >
                Get Started
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-[#E5E7EB] bg-white text-[#0F172A] hover:bg-slate-50 w-full sm:w-auto justify-center"
              >
                Learn More
              </Button>
            </motion.div>

            {/* Small Trust Indicator */}
            <motion.div
              variants={fadeUpVariant}
              className="pt-6 border-t border-[#E5E7EB] w-full flex flex-wrap items-center gap-4 text-xs font-medium text-[#6B7280]"
            >
              <div className="flex items-center gap-1.5 text-[#0F172A] font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
                <span>Trusted by Manufacturers & Recycling Partners</span>
              </div>
              <span className="hidden sm:inline text-slate-300">•</span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-blue-600" /> ISO 14001 Compliant</span>
                <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-blue-600" /> Real-time Matching</span>
              </div>
            </motion.div>
          </div>

          {/* RIGHT SIDE (45% / 5 Columns) - Modern UI Cards Illustration */}
          <div className="lg:col-span-5 relative w-full flex flex-col items-center justify-center">
            {/* Ambient Background Glow behind Cards */}
            <div className="absolute w-[80%] h-[80%] bg-gradient-to-tr from-blue-100/60 to-emerald-100/60 rounded-full blur-2xl -z-10" />

            <div className="w-full max-w-md flex flex-col items-center gap-4">
              {/* CARD 1: Waste Material */}
              <motion.div
                variants={floatVariant1}
                animate="animate"
                className="w-full"
              >
                <Card className="p-5 bg-white border border-[#E5E7EB] rounded-2xl shadow-sm hover:shadow-md transition-shadow relative">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-[#0F172A]">
                        <Factory className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                          Waste Material
                        </span>
                        <h4 className="text-base font-bold text-[#0F172A] font-heading">Steel Scrap</h4>
                      </div>
                    </div>
                    <Badge variant="slate" className="bg-slate-100 text-[#0F172A] font-bold text-xs px-2.5 py-1">
                      12 Tons
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#6B7280] pt-2 border-t border-slate-100">
                    <span>Source: Manufacturing Hub A</span>
                    <span className="text-emerald-600 font-medium">Available Now</span>
                  </div>
                </Card>
              </motion.div>

              {/* CONNECTOR 1: AI Match Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
                className="flex items-center gap-2 py-1 px-3.5 bg-[#2563EB] text-white rounded-full text-xs font-semibold shadow-xs z-10"
              >
                <Cpu className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '8s' }} />
                <span>AI Symbiosis Match Engine</span>
              </motion.div>

              {/* CARD 2: Recommended Industry */}
              <motion.div
                variants={floatVariant2}
                animate="animate"
                className="w-full"
              >
                <Card className="p-5 bg-white border border-blue-200/80 rounded-2xl shadow-md relative">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
                          Recommended Industry
                        </span>
                        <h4 className="text-base font-bold text-[#0F172A] font-heading">ABC Steel Ltd.</h4>
                      </div>
                    </div>
                    <Badge variant="green" className="bg-emerald-500 text-white font-bold text-xs px-2.5 py-1 shadow-2xs">
                      98% Match
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-[#6B7280] pt-2 border-t border-slate-100">
                    <span>Distance: 14.2 km</span>
                    <span className="text-[#2563EB] font-medium">High Buyer Demand</span>
                  </div>
                </Card>
              </motion.div>

              {/* CONNECTOR 2: Arrow */}
              <div className="w-0.5 h-3 bg-emerald-400/80 rounded-full" />

              {/* CARD 3: Estimated Impact */}
              <motion.div
                variants={floatVariant3}
                animate="animate"
                className="w-full"
              >
                <Card className="p-5 bg-gradient-to-r from-emerald-50/90 to-white border border-emerald-200/80 rounded-2xl shadow-sm">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-[#22C55E]">
                        <Leaf className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                          Estimated Impact
                        </span>
                        <h4 className="text-base font-bold text-[#0F172A] font-heading">CO₂ Saved</h4>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold text-[#22C55E] font-heading">2.8 Tons</span>
                      <span className="block text-[10px] text-slate-500">Diverted from Landfill</span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
};

export default Hero;
