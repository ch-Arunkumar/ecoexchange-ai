import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, CheckCircle2 } from 'lucide-react';

const reports = [
  {
    title: 'Monthly Sustainability Report',
    description: 'Comprehensive ESG carbon offset and material circularity analysis for July 2026.',
    date: 'Jul 31, 2026',
    size: '2.4 MB',
    format: 'PDF',
  },
  {
    title: 'AI Performance Report',
    description: 'Deep dive into recommendation accuracy, conversion speed, and pricing models.',
    date: 'Jul 28, 2026',
    size: '1.8 MB',
    format: 'PDF',
  },
  {
    title: 'Waste Utilization Report',
    description: 'Detailed breakdown of ferrous, non-ferrous and combustion byproduct flows.',
    date: 'Jul 25, 2026',
    size: '3.1 MB',
    format: 'PDF',
  },
  {
    title: 'Environmental Impact Report',
    description: 'Third-party verifiable audit data for greenhouse gas emission reductions.',
    date: 'Jul 20, 2026',
    size: '4.2 MB',
    format: 'PDF',
  },
];

export const RecentReports = ({ onDownload }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Recent Sustainability Reports</h2>
        <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">4 Downloadable Audits</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {reports.map((report, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.08 }}
            whileHover={{ y: -4 }}
            className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1 leading-snug">{report.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3 line-clamp-2">
                {report.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">{report.date}</span>
              <button
                onClick={() => onDownload(report.title)}
                className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 px-2.5 py-1 rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default RecentReports;
