import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Upload,
  Layers,
  Cpu,
  TrendingUp,
  Share2,
  CheckCircle2,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

const pipelineStages = [
  {
    id: 1,
    title: 'Waste Uploaded',
    subtitle: 'Raw Spec Input',
    icon: Upload,
    description: 'Industrial waste composition, safety data sheets, and batch volume ingested into system.',
    metric: 'Format: JSON / PDF / Image',
    latency: '4ms',
    status: 'Completed',
  },
  {
    id: 2,
    title: 'Material Classification',
    subtitle: 'NLP & Computer Vision',
    icon: Layers,
    description: 'AI model classifies physical state, chemical composition, and regulatory hazard tier.',
    metric: 'Accuracy: 99.4%',
    latency: '18ms',
    status: 'Completed',
  },
  {
    id: 3,
    title: 'Feature Extraction',
    subtitle: 'Vector Embeddings',
    icon: Cpu,
    description: 'Maps material characteristics into high-dimensional 768-vector embedding space.',
    metric: 'Vector: 768-Dim Dense',
    latency: '12ms',
    status: 'Completed',
  },
  {
    id: 4,
    title: 'Similarity Analysis',
    subtitle: 'Cosine & HNSW Search',
    icon: TrendingUp,
    description: 'Scans thousands of downstream industrial feedstock profiles for compatible properties.',
    metric: 'Index: HNSW KNN',
    latency: '24ms',
    status: 'Completed',
  },
  {
    id: 5,
    title: 'Graph Matching',
    subtitle: 'Knowledge Topology',
    icon: Share2,
    description: 'Constructs semantic graph edges calculating transport logistics, revenue, and carbon offset.',
    metric: 'Nodes Scanned: 1,420+',
    latency: '31ms',
    status: 'Active',
  },
  {
    id: 6,
    title: 'Industry Recommendation',
    subtitle: 'Ranked Matching',
    icon: ShieldCheck,
    description: 'Delivers ranked, actionable circular economy recommendations with predicted economic return.',
    metric: 'Match Confidence: High',
    latency: '8ms',
    status: 'Ready',
  },
];

export const MatchingPipeline = () => {
  const [activeStep, setActiveStep] = useState(5);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev % pipelineStages.length) + 1);
    }, 3500);
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl relative overflow-hidden backdrop-blur-xl transition-colors">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-black border border-emerald-200 dark:border-emerald-800 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Automated AI Pipeline
            </span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            End-to-End Waste Matching Engine
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Watch how EcoExchange AI ingests raw material specs and transforms them into circular economy graph relationships.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              isPlaying
                ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950 shadow-md'
                : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-white shadow-xs'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Auto Simulation' : 'Paused'}</span>
          </button>
          <button
            onClick={() => setActiveStep(1)}
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-xl"
            title="Restart Pipeline"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="mb-8 hidden lg:block">
        <div className="relative flex items-center justify-between">
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-200 dark:bg-slate-800 rounded-full z-0" />
          <motion.div
            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-blue-500 rounded-full z-0"
            initial={{ width: '0%' }}
            animate={{ width: `${((activeStep - 1) / (pipelineStages.length - 1)) * 100}%` }}
            transition={{ duration: 0.5 }}
          />

          {pipelineStages.map((stage) => {
            const Icon = stage.icon;
            const isActive = stage.id === activeStep;
            const isCompleted = stage.id < activeStep;

            return (
              <button
                key={stage.id}
                onClick={() => {
                  setActiveStep(stage.id);
                  setIsPlaying(false);
                }}
                className="relative z-10 group flex flex-col items-center focus:outline-none"
              >
                <motion.div
                  whileHover={{ scale: 1.15 }}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm transition-all shadow-lg ${
                    isActive
                      ? 'bg-emerald-600 text-white dark:bg-slate-900 dark:text-emerald-400 border-2 border-emerald-500 ring-4 ring-emerald-500/20 scale-110'
                      : isCompleted
                      ? 'bg-emerald-500 text-white border border-emerald-400'
                      : 'bg-white dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                </motion.div>
                <span
                  className={`mt-2 text-xs font-bold max-w-[100px] text-center leading-tight transition-colors ${
                    isActive
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : isCompleted
                      ? 'text-slate-800 dark:text-slate-200'
                      : 'text-slate-400'
                  }`}
                >
                  {stage.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pipelineStages.map((stage) => {
          const Icon = stage.icon;
          const isActive = stage.id === activeStep;
          const isCompleted = stage.id < activeStep;

          return (
            <motion.div
              key={stage.id}
              onClick={() => {
                setActiveStep(stage.id);
                setIsPlaying(false);
              }}
              whileHover={{ y: -3 }}
              className={`p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                isActive
                  ? 'bg-emerald-50 dark:bg-slate-900 text-slate-900 dark:text-white border-2 border-emerald-500 shadow-xl ring-2 ring-emerald-500/20'
                  : isCompleted
                  ? 'bg-emerald-50/40 dark:bg-emerald-950/20 text-slate-900 dark:text-white border-emerald-200 dark:border-emerald-900/50'
                  : 'bg-slate-50/60 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 border-slate-200/60 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-7 h-7 rounded-xl text-xs font-extrabold flex items-center justify-center ${
                      isActive
                        ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
                        : isCompleted
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    0{stage.id}
                  </span>
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'}`}>
                    {stage.subtitle}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/40 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700/50">
                  ⚡ {stage.latency}
                </span>
              </div>

              <div className="flex items-center gap-3 mb-2">
                <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-emerald-600 dark:text-emerald-400'}`} />
                <h4 className="font-bold text-base">{stage.title}</h4>
              </div>

              <p className="text-xs mb-3 leading-relaxed text-slate-600 dark:text-slate-300">
                {stage.description}
              </p>

              <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-[11px]">
                <span className={`font-semibold ${isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
                  {stage.metric}
                </span>
                {isActive && (
                  <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold animate-pulse">
                    Processing Stage <ArrowRight className="w-3 h-3" />
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default MatchingPipeline;
