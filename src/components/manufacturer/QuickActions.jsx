import React from 'react';
import { motion } from 'framer-motion';
import { Upload, Eye, Sparkles, BarChart2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const actions = [
  {
    title: 'Upload Waste',
    description: 'Post new industrial waste materials for AI analysis & matching.',
    icon: Upload,
    color: 'from-emerald-500 to-teal-600',
    link: '/manufacturer/upload',
  },
  {
    title: 'View Listings',
    description: 'Manage active waste postings, quantities, and demand.',
    icon: Eye,
    color: 'from-teal-600 to-cyan-600',
    link: '/manufacturer/listings',
  },
  {
    title: 'AI Recommendations',
    description: 'Explore instant match suggestions with buyers & recyclers.',
    icon: Sparkles,
    color: 'from-cyan-600 to-blue-600',
    link: '/manufacturer/ai-recommendations',
  },
  {
    title: 'Analytics',
    description: 'Track waste disposal metrics, revenue, and carbon offsets.',
    icon: BarChart2,
    color: 'from-blue-600 to-indigo-600',
    link: '/manufacturer/analytics',
  },
];

export const QuickActions = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Quick Actions</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {actions.map((action, idx) => {
          const IconComp = action.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.08 }}
              whileHover={{ y: -4 }}
              onClick={() => navigate(action.link)}
              className="group cursor-pointer bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between"
            >
              <div>
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-r ${action.color} flex items-center justify-center text-white shadow-md mb-4 group-hover:scale-105 transition-transform duration-300`}>
                  <IconComp className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {action.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                  {action.description}
                </p>
              </div>

              <div className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform">
                <span>Proceed</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;
