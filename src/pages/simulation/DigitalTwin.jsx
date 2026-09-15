import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  Cpu,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
  TrendingUp,
  Building2,
  Package,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { simulationService } from '@/services/simulationService';

export const DigitalTwin = () => {
  const [scenario, setScenario] = useState('ai_optimized');
  const [simulationData, setSimulationData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    runScenario(scenario);
  }, []);

  const runScenario = async (sc) => {
    setLoading(true);
    setScenario(sc);
    try {
      const res = await simulationService.runSimulation(sc);
      setSimulationData(res.data || null);
    } catch (err) {
      console.warn('Failed to execute simulation scenario');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <Helmet>
        <title>Industrial Digital Twin & Material Flow Simulation | EcoExchange AI</title>
      </Helmet>

      {/* HEADER BANNER */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800 rounded-full text-xs font-bold">
            <Cpu className="w-3.5 h-3.5" />
            <span>Digital Twin Simulation Engine v5.0</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Industrial Digital Twin & Material Flow
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            Simulate real-time industrial byproduct flow, scenario bottlenecks, and cross-industry reuse optimization across the supply network.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {['ai_optimized', 'high_demand', 'factory_shutdown'].map((sc) => (
            <button
              key={sc}
              onClick={() => runScenario(sc)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                scenario === sc
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {sc.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* SIMULATION VISUALIZATION NODE CANVAS */}
      <div className="bg-slate-950 rounded-3xl p-8 text-white border border-slate-800 shadow-2xl space-y-8 relative overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 text-xs font-bold text-purple-400 uppercase tracking-widest">
            <Sparkles className="w-4 h-4" />
            <span>Animated Circular Flow Pipeline</span>
          </div>
          <span className="text-xs text-slate-400 font-bold">
            Flow Rate: <strong className="text-emerald-400">{simulationData?.flowRate || '45.2 Tons/Day'}</strong>
          </span>
        </div>

        {/* PIPELINE NODES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 space-y-2 text-xs">
            <span className="text-purple-400 font-bold uppercase text-[10px]">Manufacturer Origin</span>
            <h4 className="font-extrabold text-white text-base">{simulationData?.nodes?.[0]?.name || 'Origin Manufacturer Facility'}</h4>
            <p className="text-slate-400">Status: <span className="text-emerald-400 font-bold">Optimal Melt Output</span></p>
          </div>

          <div className="flex flex-col items-center justify-center space-y-2 text-slate-400 text-xs font-bold">
            <motion.div
              animate={{ x: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="flex items-center gap-2 text-emerald-400 bg-emerald-950/60 px-4 py-2 rounded-full border border-emerald-800/80"
            >
              <span>15.0 Tons Scrap Moving</span>
              <ArrowRight className="w-4 h-4" />
            </motion.div>
          </div>

          <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 space-y-2 text-xs">
            <span className="text-blue-400 font-bold uppercase text-[10px]">Target Buyer Facility</span>
            <h4 className="font-extrabold text-white text-base">{simulationData?.nodes?.[2]?.name || 'Target Processing Facility'}</h4>
            <p className="text-slate-400">Status: <span className="text-blue-400 font-bold">Direct EAF Intake</span></p>
          </div>
        </div>
      </div>

      {/* METRICS COMPARISON */}
      {simulationData && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase">Simulated Waste Reused</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {simulationData.simulated.wasteReusedTons} Tons
            </div>
            <span className="text-xs text-emerald-600 font-bold">{simulationData.simulated.improvementPercentage} vs Baseline</span>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase">Simulated Carbon Saved</span>
            <div className="text-2xl font-black text-emerald-600">
              {simulationData.simulated.carbonSavedTons} Tons CO2e
            </div>
            <span className="text-xs text-slate-500 font-semibold">Net Zero Offset</span>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase">Simulated Platform Revenue</span>
            <div className="text-2xl font-black text-purple-600">
              {simulationData.simulated.revenue}
            </div>
            <span className="text-xs text-purple-500 font-semibold">Network Efficiency: {simulationData.simulated.networkEfficiency}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default DigitalTwin;
