import React from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  BookOpen,
  Cpu,
  Share2,
  Database,
  Leaf,
  ShieldCheck,
  Award,
  Layers,
  CheckCircle2,
} from 'lucide-react';

export const AboutProject = () => {
  return (
    <div className="space-y-10 pb-16 max-w-6xl mx-auto">
      <Helmet>
        <title>About Project & Architecture | EcoExchange AI</title>
      </Helmet>

      {/* HEADER BANNER */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl relative overflow-hidden space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold">
          <BookOpen className="w-4 h-4" />
          <span>IEEE B.Tech Final Year Project</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          EcoExchange AI: Industrial Waste Matchmaking Platform
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-4xl">
          An AI-powered B2B circular economy platform connecting manufacturing byproduct producers with downstream buyers using Neo4j Knowledge Graphs, Scikit-learn predictive AI, and automated carbon accounting.
        </p>
      </div>

      {/* OBJECTIVES & ARCHITECTURE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Award className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Key Objectives</h3>
          </div>
          <ul className="space-y-3 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Divert industrial waste from landfills into productive cross-industry reuse.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Map complex supply chain topology using Neo4j graph databases.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Predict deal success probabilities with Scikit-learn Machine Learning.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Calculate Scope 3 carbon savings and automate ESG reporting.</span>
            </li>
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Layers className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Technology Stack</h3>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <span className="text-slate-400 font-bold uppercase text-[10px] block">Frontend</span>
              <strong className="text-slate-900 dark:text-white font-bold">React 19 + Tailwind CSS</strong>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <span className="text-slate-400 font-bold uppercase text-[10px] block">Backend</span>
              <strong className="text-slate-900 dark:text-white font-bold">Node.js + Express.js</strong>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <span className="text-slate-400 font-bold uppercase text-[10px] block">Relational DB</span>
              <strong className="text-slate-900 dark:text-white font-bold">PostgreSQL</strong>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <span className="text-slate-400 font-bold uppercase text-[10px] block">Graph DB</span>
              <strong className="text-slate-900 dark:text-white font-bold">Neo4j Bolt Driver</strong>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl col-span-2">
              <span className="text-slate-400 font-bold uppercase text-[10px] block">AI & ML Engine</span>
              <strong className="text-slate-900 dark:text-white font-bold">Python Scikit-learn + Pandas</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutProject;
