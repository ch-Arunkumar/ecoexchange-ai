import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Factory,
  ShoppingBag,
  Shield,
  Sparkles,
  BarChart3,
  Handshake,
  ArrowUpRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const docCards = [
  {
    title: 'Manufacturer Guide',
    icon: Factory,
    category: 'Listing & Upload',
    description: 'Learn how to list industrial byproducts, set purity parameters, manage stock levels, and review buyer inquiries.',
    url: '/manufacturer/dashboard',
    color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  },
  {
    title: 'Buyer Procurement Guide',
    icon: ShoppingBag,
    category: 'Secondary Procurement',
    description: 'Step-by-step instructions on searching material marketplace, saving favorites, and sending purchase offer cards.',
    url: '/buyer/marketplace',
    color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  },
  {
    title: 'Admin Governance & Oversight',
    icon: Shield,
    category: 'Platform Governance',
    description: 'Enterprise administration, corporate KYC verification, waste inventory oversight, and executive reports.',
    url: '/admin/dashboard',
    color: 'bg-purple-50 text-purple-600 dark:bg-purple-950/80 dark:text-purple-400 border-purple-200 dark:border-purple-800',
  },
  {
    title: 'AI Recommendation Guide',
    icon: Sparkles,
    category: 'Graph AI Engine',
    description: 'Understanding vector similarity matching, material purity compatibility, and circular economy topology nodes.',
    url: '/ai-graph',
    color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
  },
  {
    title: 'Analytics & Carbon Auditing',
    icon: BarChart3,
    category: 'ESG Reporting',
    description: 'Track CO2e emissions avoided, landfill diversion metrics, revenue generated, and downloadable audit certificates.',
    url: '/manufacturer/analytics',
    color: 'bg-teal-50 text-teal-600 dark:bg-teal-950/80 dark:text-teal-400 border-teal-200 dark:border-teal-800',
  },
  {
    title: 'Deal Management & Escrow Guide',
    icon: Handshake,
    category: 'Escrow Vault',
    description: 'Complete walkthrough of payment escrow stages, shipment telemetry, weighing bridge verification, and release protocols.',
    url: '/deals',
    color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/80 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  },
];

export const DocumentationCards = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-500" />
          Documentation & Guides
        </h2>
        <span className="text-xs font-bold text-slate-400">6 Core Guides</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {docCards.map((doc, idx) => {
          const Icon = doc.icon;
          return (
            <motion.div
              key={doc.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => navigate(doc.url)}
              className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-3xl shadow-sm hover:shadow-lg hover:border-emerald-300 dark:hover:border-emerald-700 transition-all cursor-pointer flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-2xl border ${doc.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {doc.category}
                  </span>
                </div>

                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {doc.title}
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">
                  {doc.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <span>Read Full Documentation</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default DocumentationCards;
