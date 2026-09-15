import React from 'react';
import { ShieldCheck, Award, CheckCircle2, FileCheck } from 'lucide-react';

export const Certifications = ({ certs = [] }) => {
  const defaultCerts = [
    { name: 'ISO 14001', label: 'Environmental Management', verified: true },
    { name: 'ISO 9001', label: 'Quality Management Standards', verified: true },
    { name: 'GST Compliant', label: 'Registered Tax Entity', verified: true },
    { name: 'Pollution Control', label: 'State PCB Clearance', verified: true },
    { name: 'Environmental Clearance', label: 'Ministry Clearance No. 8812', verified: true },
    { name: 'Green ESG Badge', label: 'EcoExchange Certified Level A', verified: true },
  ];

  const list = certs.length > 0 ? certs : defaultCerts;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-500" />
          Verified Corporate Certifications & Accreditation ({list.length})
        </h3>
        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
          Audited Entity
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((cert) => (
          <div
            key={cert.name}
            className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 flex items-start gap-3"
          >
            <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>

            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                  {cert.name}
                </h4>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {cert.label}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Certifications;
