import React, { useRef, useState, useEffect } from 'react';
import { motion, useInView, type Variants } from 'framer-motion';
import CountUpModule from 'react-countup';
import { Building2, Recycle, Leaf, BrainCircuit } from 'lucide-react';
import { Container } from '@/layout/Container';
import { API_BASE_URL } from '@/services/api';

const CountUp = typeof CountUpModule === 'function' 
  ? CountUpModule 
  : ((CountUpModule as any)?.CountUp || (CountUpModule as any)?.default || 'span');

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

export const StatsSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-50px' });

  const [metrics, setMetrics] = useState({
    companies: 0,
    materialsCount: 0,
    wasteReusedTons: 0,
    carbonSavedTons: 0,
    activeMatches: 0,
  });

  useEffect(() => {
    const fetchLiveStats = async () => {
      try {
        const [compRes, matRes] = await Promise.allSettled([
          fetch(`${API_BASE_URL}/companies`).then((r) => r.ok ? r.json() : { data: [] }),
          fetch(`${API_BASE_URL}/materials`).then((r) => r.ok ? r.json() : { data: [] }),
        ]);

        const companies = compRes.status === 'fulfilled' ? (compRes.value.data || []) : [];
        const materials = matRes.status === 'fulfilled' ? (matRes.value.data || []) : [];

        const totalTons = Array.isArray(materials)
          ? materials.reduce((acc, m) => acc + (parseFloat(m.quantity) || 0), 0)
          : 0;

        setMetrics({
          companies: Array.isArray(companies) ? companies.length : 0,
          materialsCount: Array.isArray(materials) ? materials.length : 0,
          wasteReusedTons: Math.round(totalTons),
          carbonSavedTons: Math.round(totalTons * 1.8),
          activeMatches: Array.isArray(materials) ? materials.length : 0,
        });
      } catch (e) {
        console.warn('Failed to load landing page live statistics');
      }
    };

    fetchLiveStats();
  }, []);

  const statsData: StatItem[] = [
    {
      id: 1,
      title: 'Verified Enterprises',
      value: metrics.companies,
      suffix: metrics.companies > 0 ? '+' : '',
      icon: Building2,
      iconBg: 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
      iconColor: 'text-slate-900 dark:text-white',
    },
    {
      id: 2,
      title: 'Available Waste Feedstock',
      value: metrics.wasteReusedTons,
      suffix: ' Tons',
      icon: Recycle,
      iconBg: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      id: 3,
      title: 'Estimated Carbon Avoidance',
      value: metrics.carbonSavedTons,
      suffix: ' Tons',
      icon: Leaf,
      iconBg: 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800',
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      id: 4,
      title: 'Live Catalog Listings',
      value: metrics.materialsCount,
      suffix: '',
      icon: BrainCircuit,
      iconBg: 'bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-800',
      iconColor: 'text-purple-600 dark:text-purple-400',
    },
  ];

  const containerVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: 'easeOut',
        staggerChildren: 0.1,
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
    <section
      ref={sectionRef}
      className="w-full bg-white dark:bg-slate-900 py-20 lg:py-28 border-y border-slate-200/80 dark:border-slate-800 relative overflow-hidden transition-colors duration-300"
    >
      <Container>
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-14 lg:mb-18"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-heading text-slate-900 dark:text-white tracking-tight mb-4">
            Industrial Impact in Numbers
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-normal leading-relaxed">
            Helping industries reduce waste through intelligent resource exchange calculated directly from platform inventory.
          </p>
        </motion.div>

        {/* 4 Statistics Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
        >
          {statsData.map((stat) => {
            const IconComponent = stat.icon;

            return (
              <motion.div
                key={stat.id}
                variants={cardVariants}
                whileHover={{ y: -6, transition: { duration: 0.25 } }}
                className="group relative bg-white dark:bg-slate-900 p-7 lg:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md hover:shadow-xl hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 flex flex-col justify-between"
              >
                {/* Top Row Icon */}
                <div className="flex items-center justify-between mb-6">
                  <div
                    className={`w-14 h-14 rounded-2xl border ${stat.iconBg} flex items-center justify-center ${stat.iconColor} transition-transform duration-300 group-hover:scale-105 shadow-xs`}
                  >
                    <IconComponent className="w-7 h-7" />
                  </div>
                </div>

                {/* Counter & Label */}
                <div>
                  <div className="text-4xl lg:text-5xl font-extrabold font-heading text-slate-900 dark:text-white tracking-tight mb-2">
                    {isInView ? (
                      <CountUp
                        start={0}
                        end={stat.value}
                        duration={2.0}
                        separator=","
                        decimals={stat.decimals || 0}
                        suffix={stat.suffix}
                      />
                    ) : (
                      `0${stat.suffix}`
                    )}
                  </div>
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-100 transition-colors">
                    {stat.title}
                  </span>
                </div>

                {/* Hover Accent Bar */}
                <div className="absolute bottom-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-300 rounded-full" />
              </motion.div>
            );
          })}
        </motion.div>
      </Container>
    </section>
  );
};

export default StatsSection;
