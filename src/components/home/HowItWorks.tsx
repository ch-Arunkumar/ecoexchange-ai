import React, { useRef } from 'react';
import { motion, useInView, type Variants } from 'framer-motion';
import { Factory, BrainCircuit, Handshake, Leaf } from 'lucide-react';
import { Container } from '@/layout/Container';
import { SectionTitle } from '@/components/ui/SectionTitle';

interface StepItem {
  number: string;
  title: string;
  description: string;
  icon: React.ElementType;
  accentBg: string;
  accentBorder: string;
  iconColor: string;
}

const STEPS: StepItem[] = [
  {
    number: '01',
    title: 'List Industrial Waste',
    description: 'Manufacturers upload waste details including material type, quantity, quality, and location.',
    icon: Factory,
    accentBg: 'bg-slate-100 dark:bg-slate-800',
    accentBorder: 'border-slate-200 dark:border-slate-700',
    iconColor: 'text-slate-900 dark:text-white',
  },
  {
    number: '02',
    title: 'AI Finds the Best Match',
    description: 'Our AI analyzes compatibility, demand, and logistics to identify the most suitable industries.',
    icon: BrainCircuit,
    accentBg: 'bg-blue-50 dark:bg-blue-950/60',
    accentBorder: 'border-blue-200 dark:border-blue-800',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  {
    number: '03',
    title: 'Connect & Negotiate',
    description: 'Businesses securely communicate, negotiate terms, and finalize the exchange.',
    icon: Handshake,
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/60',
    accentBorder: 'border-emerald-200 dark:border-emerald-800',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    number: '04',
    title: 'Track Environmental Impact',
    description: 'View carbon savings, waste reduction, and sustainability metrics after every successful exchange.',
    icon: Leaf,
    accentBg: 'bg-emerald-100/70 dark:bg-emerald-900/60',
    accentBorder: 'border-emerald-300 dark:border-emerald-700',
    iconColor: 'text-emerald-700 dark:text-emerald-300',
  },
];

export const HowItWorks: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-60px' });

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

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: 'easeOut' },
    },
  };

  return (
    <section ref={sectionRef} className="w-full bg-slate-50/70 dark:bg-slate-950 py-20 lg:py-28 relative overflow-hidden border-t border-slate-200/80 dark:border-slate-800 transition-colors duration-300">
      <Container>
        {/* Section Header */}
        <SectionTitle
          badge="Simple 4-Step Process"
          title="How EcoExchange AI Works"
          subtitle="Our AI-powered workflow transforms industrial waste into valuable business opportunities in four simple steps."
          center
        />

        {/* Timeline & Cards Container */}
        <div className="relative mt-12 lg:mt-18">
          {/* Horizontal Connecting Timeline Bar (Desktop) */}
          <div className="hidden lg:block absolute top-[52px] left-[8%] right-[8%] h-[2px] bg-slate-200 dark:bg-slate-800 -z-0">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{ duration: 1.2, ease: 'easeInOut', delay: 0.2 }}
              className="h-full bg-gradient-to-r from-slate-900 via-blue-600 to-emerald-500 origin-left rounded-full"
            />
          </div>

          {/* Vertical Connecting Timeline Bar (Mobile) */}
          <div className="block lg:hidden absolute top-[40px] bottom-[40px] left-[28px] w-[2px] bg-slate-200 dark:bg-slate-800 -z-0">
            <motion.div
              initial={{ scaleY: 0 }}
              animate={isInView ? { scaleY: 1 } : { scaleY: 0 }}
              transition={{ duration: 1.2, ease: 'easeInOut', delay: 0.2 }}
              className="w-full bg-gradient-to-b from-slate-900 via-blue-600 to-emerald-500 origin-top rounded-full"
            />
          </div>

          {/* 4 Step Cards Grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 relative z-10 items-stretch"
          >
            {STEPS.map((step) => {
              const IconComponent = step.icon;

              return (
                <motion.div
                  key={step.number}
                  variants={cardVariants}
                  whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  className="group relative bg-white dark:bg-slate-900 p-7 lg:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md hover:shadow-xl hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 flex flex-col justify-between h-full"
                >
                  {/* Step Header */}
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <motion.div
                        whileHover={{ rotate: 6, scale: 1.05 }}
                        transition={{ type: 'spring', stiffness: 300 }}
                        className={`w-14 h-14 rounded-2xl border ${step.accentBg} ${step.accentBorder} flex items-center justify-center ${step.iconColor} shadow-xs`}
                      >
                        <IconComponent className="w-7 h-7" />
                      </motion.div>
                      <span className="text-2xl font-extrabold font-heading text-slate-300 dark:text-slate-700 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {step.number}
                      </span>
                    </div>

                    {/* Step Title & Description */}
                    <h3 className="text-xl font-bold font-heading text-slate-900 dark:text-white mb-3 leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 font-normal leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {/* Step Progress Indicator Footer */}
                  <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-400 dark:text-slate-500">Step {step.number} of 04</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 group-hover:bg-emerald-500 transition-colors" />
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </Container>
    </section>
  );
};

export default HowItWorks;
