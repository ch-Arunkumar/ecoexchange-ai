import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Leaf, Sliders, Target, MapPin, Sparkles, Save } from 'lucide-react';

export const SustainabilityPreferences = ({ onSave }) => {
  const [preferences, setPreferences] = useState({
    categories: 'Ferrous Metals, Fly Ash, Polymers',
    maxDistance: '250 km',
    buyerIndustries: 'Steel Mills, Cement Works, Construction',
    minAiScore: '85%',
    carbonTarget: '200 Tons CO₂ / year',
    monthlyTarget: '30 Tons Waste / month',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPreferences((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave('Sustainability preferences saved');
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.25 }}
      className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6"
    >
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Sustainability & AI Matching Preferences</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Configure AI matching parameters, radius limits, and ESG goals</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs font-semibold">
        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            Preferred Material Categories
          </label>
          <input
            type="text"
            name="categories"
            value={preferences.categories}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all"
          />
        </div>

        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            Max Transport Distance Radius
          </label>
          <input
            type="text"
            name="maxDistance"
            value={preferences.maxDistance}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all"
          />
        </div>

        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            Preferred Buyer Industries
          </label>
          <input
            type="text"
            name="buyerIndustries"
            value={preferences.buyerIndustries}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all"
          />
        </div>

        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            Minimum AI Match Score Threshold
          </label>
          <input
            type="text"
            name="minAiScore"
            value={preferences.minAiScore}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all"
          />
        </div>

        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            Annual Carbon Reduction Goal
          </label>
          <input
            type="text"
            name="carbonTarget"
            value={preferences.carbonTarget}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all"
          />
        </div>

        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            Monthly Sustainability Target
          </label>
          <input
            type="text"
            name="monthlyTarget"
            value={preferences.monthlyTarget}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all"
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>Save Preferences</span>
        </button>
      </div>
    </motion.form>
  );
};

export default SustainabilityPreferences;
