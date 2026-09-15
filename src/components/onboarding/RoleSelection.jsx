import React from 'react';
import { motion } from 'framer-motion';
import { Factory, ShoppingBag, Shield, CheckCircle2, ArrowRight } from 'lucide-react';

const roles = [
  {
    id: 'manufacturer',
    title: 'Manufacturer',
    icon: Factory,
    tagline: 'Manage waste & find buyers',
    bullets: ['Publish industrial byproduct batches', 'Receive AI buyer recommendations', 'Track carbon emissions avoided'],
    color: 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400',
    btnBg: 'bg-emerald-600 text-white',
  },
  {
    id: 'buyer',
    title: 'Material Buyer',
    icon: ShoppingBag,
    tagline: 'Discover materials & submit requests',
    bullets: ['Search verified secondary inventory', 'Issue escrow purchase offers', 'Connect with industrial suppliers'],
    color: 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400',
    btnBg: 'bg-blue-600 text-white',
  },
  {
    id: 'admin',
    title: 'Platform Admin',
    icon: Shield,
    tagline: 'Monitor ecosystem & audit KYC',
    bullets: ['Enterprise corporate KYC compliance', 'Monitor AI engine node health', 'Export executive ESG audit reports'],
    color: 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400',
    btnBg: 'bg-purple-600 text-white',
  },
];

export const RoleSelection = ({ selectedRole, onSelectRole, onContinue }) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl space-y-8 max-w-4xl mx-auto my-auto">
      <div className="text-center space-y-2 max-w-lg mx-auto">
        <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
          Step 2 of Guided Onboarding
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Select Your Primary Portal Role
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Choose how you intend to interact with the platform. You can switch roles anytime using the Portal Switcher.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {roles.map((role) => {
          const Icon = role.icon;
          const isSelected = selectedRole === role.id;

          return (
            <motion.div
              key={role.id}
              whileHover={{ y: -4 }}
              onClick={() => onSelectRole(role.id)}
              className={`p-6 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-6 ${
                isSelected
                  ? `${role.color} shadow-lg ring-2 ring-emerald-500/20`
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-2xl bg-slate-900 text-white dark:bg-slate-800">
                    <Icon className="w-6 h-6 text-emerald-400" />
                  </div>
                  {isSelected && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {role.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                    {role.tagline}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200/40 dark:border-slate-800">
                  {role.bullets.map((b) => (
                    <div key={b} className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <span
                  className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                    isSelected ? role.btnBg : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span>{isSelected ? 'Selected' : 'Select Role'}</span>
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={onContinue}
          className="flex items-center gap-2 px-8 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md transition-all"
        >
          <span>Continue to Product Tour</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default RoleSelection;
