import React from 'react';
import { Building2, Factory, Layers, Award } from 'lucide-react';

export const AboutCompany = ({ company }) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-800">
          <Building2 className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            About {company.name}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Corporate overview and circular manufacturing capabilities.
          </p>
        </div>
      </div>

      <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>{company.overview}</p>
        <p>{company.description}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="bg-slate-50/80 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800 space-y-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-emerald-500" />
            Core Industries Served
          </span>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {company.coreIndustries?.map((ind) => (
              <span
                key={ind}
                className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-bold text-xs px-2.5 py-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs"
              >
                {ind}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-slate-50/80 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800 space-y-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Factory className="w-3.5 h-3.5 text-blue-500" />
            Manufacturing & Processing Capacity
          </span>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white pt-1">
            {company.capacity}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutCompany;
