import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  Award,
  BarChart2,
  CheckCircle2,
  Cpu,
  Layers,
  Sparkles,
  Zap,
  TrendingUp,
  FileSpreadsheet,
} from 'lucide-react';
import { aiService } from '@/services/aiService';

export const AIEvaluation = () => {
  const [evalData, setEvalData] = useState(null);

  useEffect(() => {
    fetchEvaluationData();
  }, []);

  const fetchEvaluationData = async () => {
    try {
      const res = await aiService.getEvaluation();
      setEvalData(res.data || null);
    } catch (err) {
      console.warn('Failed to load evaluation benchmarks');
    }
  };

  const exportBenchmarkCSV = () => {
    if (!evalData?.benchmarks) return;
    const headers = 'Method,Precision,Recall,F1-Score,MRR,Latency\n';
    const b = evalData.benchmarks;
    const rows = [
      `Random,${b.random.precision},${b.random.recall},${b.random.f1},${b.random.mrr},${b.random.latencyMs}\n`,
      `Rule-Based,${b.ruleBased.precision},${b.ruleBased.recall},${b.ruleBased.f1},${b.ruleBased.mrr},${b.ruleBased.latencyMs}\n`,
      `Neo4j Graph,${b.neo4jGraph.precision},${b.neo4jGraph.recall},${b.neo4jGraph.f1},${b.neo4jGraph.mrr},${b.neo4jGraph.latencyMs}\n`,
      `Scikit-learn ML,${b.scikitMl.precision},${b.scikitMl.recall},${b.scikitMl.f1},${b.scikitMl.mrr},${b.scikitMl.latencyMs}\n`,
    ];
    const blob = new Blob([headers, ...rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `IEEE_AI_Evaluation_Benchmark_${Date.now()}.csv`;
    a.click();
  };

  const bm = evalData?.benchmarks;

  return (
    <div className="space-y-8 pb-16">
      <Helmet>
        <title>IEEE AI Research Evaluation & Benchmarks | EcoExchange AI</title>
      </Helmet>

      {/* HEADER BANNER */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800 rounded-full text-xs font-bold">
            <Award className="w-3.5 h-3.5" />
            <span>IEEE Research Paper Validation Engine</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            AI Model Evaluation & Benchmarking
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            Quantitative evaluation comparing Scikit-learn Predictive ML against Baseline (Random, Rule-Based, Neo4j Graph) over 1,420 test listings.
          </p>
        </div>

        <button
          onClick={exportBenchmarkCSV}
          className="px-5 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-2xl shadow-md transition-all flex items-center gap-2"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Export Benchmark Data (CSV)</span>
        </button>
      </div>

      {/* BENCHMARK COMPARISON TABLE */}
      {bm && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Quantitative Performance Comparison Table</h3>
            <span className="text-xs font-extrabold text-purple-600">Dataset Size: {evalData.datasetSize} Listings</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase text-slate-400">
                  <th className="py-3 px-4">Methodology</th>
                  <th className="py-3 px-4">Precision</th>
                  <th className="py-3 px-4">Recall</th>
                  <th className="py-3 px-4">F1-Score</th>
                  <th className="py-3 px-4">MRR</th>
                  <th className="py-3 px-4">Inference Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-bold">
                <tr>
                  <td className="py-3 px-4 text-slate-500">Method 1: Random Choice</td>
                  <td className="py-3 px-4 text-slate-600">{bm.random.precision}</td>
                  <td className="py-3 px-4 text-slate-600">{bm.random.recall}</td>
                  <td className="py-3 px-4 text-slate-600">{bm.random.f1}</td>
                  <td className="py-3 px-4 text-slate-600">{bm.random.mrr}</td>
                  <td className="py-3 px-4 text-slate-600">{bm.random.latencyMs}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-slate-500">Method 2: Rule-Based Scoring</td>
                  <td className="py-3 px-4 text-slate-600">{bm.ruleBased.precision}</td>
                  <td className="py-3 px-4 text-slate-600">{bm.ruleBased.recall}</td>
                  <td className="py-3 px-4 text-slate-600">{bm.ruleBased.f1}</td>
                  <td className="py-3 px-4 text-slate-600">{bm.ruleBased.mrr}</td>
                  <td className="py-3 px-4 text-slate-600">{bm.ruleBased.latencyMs}</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-slate-500">Method 3: Neo4j Graph Cypher</td>
                  <td className="py-3 px-4 text-blue-600 font-extrabold">{bm.neo4jGraph.precision}</td>
                  <td className="py-3 px-4 text-blue-600 font-extrabold">{bm.neo4jGraph.recall}</td>
                  <td className="py-3 px-4 text-blue-600 font-extrabold">{bm.neo4jGraph.f1}</td>
                  <td className="py-3 px-4 text-blue-600 font-extrabold">{bm.neo4jGraph.mrr}</td>
                  <td className="py-3 px-4 text-slate-600">{bm.neo4jGraph.latencyMs}</td>
                </tr>
                <tr className="bg-purple-50/50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-100">
                  <td className="py-4 px-4 font-black flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span>Method 4: Scikit-learn Predictive ML (Ours)</span>
                  </td>
                  <td className="py-4 px-4 font-black text-purple-700 dark:text-purple-400 text-sm">{bm.scikitMl.precision}</td>
                  <td className="py-4 px-4 font-black text-purple-700 dark:text-purple-400 text-sm">{bm.scikitMl.recall}</td>
                  <td className="py-4 px-4 font-black text-purple-700 dark:text-purple-400 text-sm">{bm.scikitMl.f1}</td>
                  <td className="py-4 px-4 font-black text-purple-700 dark:text-purple-400 text-sm">{bm.scikitMl.mrr}</td>
                  <td className="py-4 px-4 font-black text-emerald-600 text-sm">{bm.scikitMl.latencyMs}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIEvaluation;
