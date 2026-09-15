import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Factory, ShoppingBag, ShieldAlert, ArrowRight, Lock, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from '@/components/auth/AuthLayout';

export const SelectRole = () => {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState('manufacturer');

  const roles = [
    {
      id: 'manufacturer',
      title: 'Manufacturer',
      description: 'List industrial waste, optimize recycling channels, and track ESG carbon savings.',
      icon: Factory,
      badge: 'Popular',
      color: 'emerald',
      disabled: false,
    },
    {
      id: 'buyer',
      title: 'Buyer / Recycler',
      description: 'Source raw waste materials, place bids, and automate circular procurement.',
      icon: ShoppingBag,
      badge: 'Active',
      color: 'blue',
      disabled: false,
    },
  ];

  const handleContinue = () => {
    navigate(`/register?role=${selectedRole}`);
  };

  return (
    <AuthLayout
      title="Select Your Account Type"
      subtitle="Choose the role that best describes your organization on EcoExchange AI"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3.5">
          {roles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id && !role.disabled;

            return (
              <motion.div
                key={role.id}
                whileHover={!role.disabled ? { scale: 1.01 } : {}}
                whileTap={!role.disabled ? { scale: 0.99 } : {}}
                onClick={() => {
                  if (!role.disabled) setSelectedRole(role.id);
                }}
                className={`relative p-4 sm:p-5 rounded-2xl border transition-all ${
                  role.disabled
                    ? 'opacity-60 cursor-not-allowed bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                    : isSelected
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-500 shadow-md ring-2 ring-emerald-500/20 cursor-pointer'
                    : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/70 hover:border-slate-300 dark:hover:border-slate-600 cursor-pointer'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        role.disabled
                          ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500'
                          : isSelected
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold font-heading text-slate-900 dark:text-white text-base">
                          {role.title}
                        </h3>
                        {role.disabled ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400">
                            <Lock className="w-3 h-3" /> {role.badge}
                          </span>
                        ) : (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              role.id === 'manufacturer'
                                ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                                : 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300'
                            }`}
                          >
                            {role.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {role.description}
                      </p>
                    </div>
                  </div>

                  {!role.disabled && (
                    <div className="flex items-center pt-1">
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          isSelected
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={handleContinue}
          type="button"
          className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 focus:outline-none focus:ring-4 focus:ring-emerald-300 dark:focus:ring-emerald-900 cursor-pointer mt-4"
        >
          <span>Continue with Selected Role</span>
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>
    </AuthLayout>
  );
};

export default SelectRole;
