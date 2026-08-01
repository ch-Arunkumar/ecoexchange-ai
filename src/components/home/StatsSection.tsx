import React, { useRef } from 'react';
import { motion, useInView, type Variants } from 'framer-motion';
import CountUp from 'react-countup';
import { Building2, Recycle, Leaf, BrainCircuit } from 'lucide-react';
import { Container } from '@/layout/Container';

interface StatItem {
  id: number;
  title: string;
  value: number;
  prefix?: string;
  suffix: string;
  decimals?: number;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
}

const STATS_DATA: StatItem[] = [
  {
    id: 1,
    title: 'Industries Connected',
    value: 1250,
    suffix: '+',
    icon: Building2,
    iconBg: 'bg-slate-100 border-slate-200',
    iconColor: 'text-[#0F172A]',
  },
  {
    id: 2,
    title: 'Waste Reused',
    value: 18500,
    suffix: ' Tons',
    icon: Recycle,
    iconBg: 'bg-emerald-50 border-emerald-200',
    iconColor: 'text-[#22C55E]',
  },
  {
    id: 3,
    title: 'Carbon Saved',
    value: 28000,
    suffix: ' kg',
    icon: Leaf,
    iconBg: 'bg-blue-50 border-blue-200',
    iconColor: 'text-[#2563EB]',
  },
  {
    id: 4,
    title: 'Successful AI Matches',
    value: 95,
    suffix: '%',
    icon: BrainCircuit,
    iconBg: 'bg-purple-50 border-purple-200',
    iconColor: 'text-purple-600',
  },
];

export const StatsSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-50px' });

  // Container Stagger Variants
  const containerVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut',
        staggerChildren: 0.12,
      },
    },
  };

  // Card Appearance Variant
  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: 'easeOut' },
    },
  };

  return (
    <section
      ref={sectionRef}
      className="w-full bg-white py-16 lg:py-24 border-y border-[#E5E7EB] relative overflow-hidden"
    >
      <Container>
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-12 lg:mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold font-heading text-[#0F172A] tracking-tight">
            Industrial Impact in Numbers
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#6B7280] font-normal leading-relaxed">
            Helping industries reduce waste through intelligent resource exchange.
          </p>
        </motion.div>

        {/* 4 Statistics Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {STATS_DATA.map((stat) => {
            const IconComponent = stat.icon;

            return (
              <motion.div
                key={stat.id}
                variants={cardVariants}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="group relative bg-white p-6 sm:p-7 rounded-xl border border-[#E5E7EB] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_24px_-6px_rgba(0,0,0,0.08)] hover:border-slate-300 transition-all duration-300 flex flex-col justify-between"
              >
                {/* Top Row: Icon with scale animation on hover */}
                <div className="flex items-center justify-between mb-5">
                  <div
                    className={`w-12 h-12 rounded-xl border ${stat.iconBg} flex items-center justify-center ${stat.iconColor} transition-transform duration-300 group-hover:scale-110 shadow-2xs`}
                  >
                    <IconComponent className="w-6 h-6" />
                  </div>
                </div>

                {/* Counter & Label */}
                <div>
                  <div className="text-3xl sm:text-4xl font-extrabold font-heading text-[#0F172A] tracking-tight mb-1">
                    {isInView ? (
                      <CountUp
                        start={0}
                        end={stat.value}
                        duration={2.5}
                        separator=","
                        decimals={stat.decimals || 0}
                        suffix={stat.suffix}
                      />
                    ) : (
                      `0${stat.suffix}`
                    )}
                  </div>
                  <span className="text-sm font-medium text-[#6B7280] group-hover:text-[#0F172A] transition-colors">
                    {stat.title}
                  </span>
                </div>

                {/* Subtle Hover Indicator Accent */}
                <div className="absolute bottom-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-[#2563EB]/40 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-300 rounded-full" />
              </motion.div>
            );
          })}
        </motion.div>
      </Container>
    </section>
  );
};

export default StatsSection;
