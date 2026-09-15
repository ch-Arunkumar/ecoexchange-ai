import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Network, CheckCircle2, ArrowRight } from 'lucide-react';

export const AIPipeline = () => {
  const steps = [
    { title: '1. Waste Parsing & NLP', desc: 'TensorFlow model extracts chemical composition & purity metrics', status: 'Active (42ms)', color: 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30' },
    { title: '2. Neo4j Graph Matching', desc: 'Traverses cross-industry taxonomy tree for circular reuse opportunities', status: 'Synced (18ms)', color: 'border-teal-500 bg-teal-50/50 dark:bg-teal-950/30' },
    { title: '3. Distance & Pricing Optimization', desc: 'Calculates transport cost efficiency & carbon offset ratio', status: 'Calculated (12ms)', color: 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30' },
    { title: '4. Buyer Match Generation', desc: 'Ranks top 5 buyer industries with 90%+ compatibility index', status: 'Dispatched (8ms)', color: 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30' },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Real-Time AI Pipeline & Graph Neural Engine</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Automated cross-industry waste transformation pipeline monitoring</p>
        </div>
        <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Latency: 80ms total
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {steps.map((step, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.1 }}
            className={`p-5 rounded-2xl border-2 ${step.color} space-y-3 relative`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-900 dark:text-white">{step.title}</span>
              {idx < 3 && <ArrowRight className="w-4 h-4 text-slate-400 dark:text-slate-600 hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 z-10" />}
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed">{step.desc}</p>

            <span className="text-[10px] font-extrabold uppercase text-emerald-700 dark:text-emerald-400 block">
              {step.status}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AIPipeline;
