import React from 'react';
import { motion } from 'framer-motion';
import {
  BrainCircuit,
  Network,
  MapPinned,
  Leaf,
  ShieldCheck,
  BarChart3,
  ArrowRight,
} from 'lucide-react';

const featuresData = [
  {
    id: 'ai-matching',
    icon: BrainCircuit,
    title: 'AI-Assisted Material Matching',
    description:
      'Intelligent material recommendations using compatibility scoring, buyer requirements, and Neo4j graph relationships.',
    gradient: 'from-emerald-500/10 to-teal-500/10 text-emerald-600',
  },
  {
    id: 'industry-network',
    icon: Network,
    title: 'Graph-Based Industry Network',
    description:
      'Neo4j maps relationships between manufacturers and buyers to identify optimal reuse opportunities.',
    gradient: 'from-teal-500/10 to-cyan-500/10 text-teal-600',
  },
  {
    id: 'location-optimization',
    icon: MapPinned,
    title: 'Spatial Intelligence',
    description:
      'Location-aware matching that considers the distance between manufacturers and buyers when ranking suitable material matches.',
    gradient: 'from-blue-500/10 to-indigo-500/10 text-blue-600',
  },
  {
    id: 'carbon-tracking',
    icon: Leaf,
    title: 'Carbon Impact Tracking',
    description:
      'Measure carbon savings, waste reduction, and sustainability impact after every successful exchange.',
    gradient: 'from-emerald-500/10 to-green-500/10 text-emerald-600',
  },
  {
    id: 'secure-network',
    icon: ShieldCheck,
    title: 'Secure Business Network',
    description:
      'Verified manufacturers and buyers ensure trusted industrial collaborations.',
    gradient: 'from-purple-500/10 to-indigo-500/10 text-indigo-600',
  },
  {
    id: 'analytics-dashboard',
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description:
      'Monitor waste reuse trends, AI recommendations, and ESG performance through interactive dashboards.',
    gradient: 'from-amber-500/10 to-orange-500/10 text-amber-600',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

export const Features = () => {
  return (
    <section className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-16 sm:mb-20"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 mb-4">
            Everything You Need for Smart Industrial Waste Exchange
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Powerful AI-driven tools designed to help industries reduce waste, increase profitability, and build a sustainable circular economy.
          </p>
        </motion.div>

        {/* 6 Feature Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch"
        >
          {featuresData.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.id}
                variants={cardVariants}
                whileHover={{ y: -8 }}
                className="group relative bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/60 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Icon */}
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
                  >
                    <Icon className="w-7 h-7" />
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-emerald-700 transition-colors">
                    {feature.title}
                  </h3>

                  {/* Description */}
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    {feature.description}
                  </p>
                </div>

                {/* Learn More Link */}
                <div className="pt-4 border-t border-slate-50">
                  <a
                    href="#learn-more"
                    className="inline-flex items-center text-sm font-semibold text-emerald-600 group-hover:text-emerald-700 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-md py-1"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4 ml-1.5 transform group-hover:translate-x-1.5 transition-transform duration-300" />
                  </a>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default Features;
