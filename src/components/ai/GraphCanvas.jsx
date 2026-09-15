import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Maximize2,
  Minimize2,
  RotateCcw,
  Building2,
  Layers,
  Filter,
  Zap,
  Radio,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

export const GraphCanvas = ({
  materials = [],
  selectedMaterial,
  onSelectMaterial,
  selectedIndustry,
  onSelectIndustry,
  filterMinMatch,
  setFilterMinMatch,
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!selectedMaterial) return null;

  const connectedIndustries = selectedMaterial.connectedIndustries || [];
  const filteredIndustries = connectedIndustries.filter(
    (ind) => (ind.matchScore || 0) >= filterMinMatch
  );

  const centerX = 400;
  const centerY = 260;
  const radius = 180;

  const nodePositions = filteredIndustries.map((ind, index) => {
    const angle = (index / filteredIndustries.length) * 2 * Math.PI - Math.PI / 2;
    const x = centerX + radius * Math.cos(angle);
    const y = centerY + radius * Math.sin(angle);
    return { ...ind, x, y, angle };
  });

  return (
    <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl relative overflow-hidden backdrop-blur-2xl transition-colors">
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-60 pointer-events-none" />
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Graph Toolbar */}
      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-200 dark:border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Interactive Knowledge Graph</h3>
              <span className="bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-500/30">
                LIVE AI MATRIX
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Neo4j-powered similarity topology for <strong className="text-emerald-700 dark:text-emerald-400">{selectedMaterial.name}</strong>
            </p>
          </div>
        </div>

        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Material Select Dropdown */}
          <div className="relative flex-1 md:flex-initial">
            <select
              value={selectedMaterial.id}
              onChange={(e) => {
                const found = materials.find((m) => m.id === e.target.value);
                if (found) onSelectMaterial(found);
              }}
              className="w-full bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-white text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  📦 {m.name} ({m.category})
                </option>
              ))}
            </select>
          </div>

          {/* Min Match Filter */}
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <Filter className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-slate-600 dark:text-slate-400 hidden sm:inline">Min Match:</span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400">{filterMinMatch}%</span>
            <input
              type="range"
              min="70"
              max="95"
              value={filterMinMatch}
              onChange={(e) => setFilterMinMatch(Number(e.target.value))}
              className="w-16 accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Zoom controls */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setZoomLevel((prev) => Math.max(0.8, prev - 0.1))}
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-300 transition-colors"
              title="Zoom Out"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono px-1 text-slate-600 dark:text-slate-400">{Math.round(zoomLevel * 100)}%</span>
            <button
              onClick={() => setZoomLevel((prev) => Math.min(1.3, prev + 0.1))}
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-300 transition-colors"
              title="Zoom In"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoomLevel(1)}
              className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-300 transition-colors border-l border-slate-200 dark:border-slate-700"
              title="Reset View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Canvas Area */}
      <div className="relative w-full min-h-[460px] sm:min-h-[520px] flex items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/80 dark:border-slate-800/90 overflow-hidden">
        <div
          className="hidden sm:block w-full h-full min-h-[500px] transition-transform duration-300"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          <svg viewBox="0 0 800 520" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="lineGradActive" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.9" />
              </linearGradient>
              <linearGradient id="lineGradNormal" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#64748b" stopOpacity="0.3" />
              </linearGradient>

              <filter id="glowCenter" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <filter id="glowActive" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Orbit Circle */}
            <circle
              cx={centerX}
              cy={centerY}
              r={radius}
              fill="none"
              stroke={isDark ? '#334155' : '#cbd5e1'}
              strokeDasharray="4 6"
              strokeWidth="1.5"
              className="opacity-60"
            />

            {/* Connecting Lines & Badges */}
            {nodePositions.map((node) => {
              const isNodeSelected = selectedIndustry?.id === node.id;
              const pathD = `M ${centerX} ${centerY} L ${node.x} ${node.y}`;
              const midX = (centerX + node.x) / 2;
              const midY = (centerY + node.y) / 2;

              return (
                <g key={`edge-${node.id}`} className="group cursor-pointer">
                  <line
                    x1={centerX}
                    y1={centerY}
                    x2={node.x}
                    y2={node.y}
                    stroke={isNodeSelected ? '#10b981' : isDark ? '#3b82f6' : '#64748b'}
                    strokeWidth={isNodeSelected ? 6 : 2}
                    className={`transition-all duration-300 ${isNodeSelected ? 'opacity-80' : 'opacity-30 group-hover:opacity-70'}`}
                  />

                  <line
                    x1={centerX}
                    y1={centerY}
                    x2={node.x}
                    y2={node.y}
                    stroke={isNodeSelected ? 'url(#lineGradActive)' : 'url(#lineGradNormal)'}
                    strokeWidth={isNodeSelected ? 3.5 : 2}
                    strokeDasharray={isNodeSelected ? 'none' : '6 4'}
                  />

                  <circle r="4" fill="#10b981">
                    <animateMotion path={pathD} dur={`${3.5 - (node.matchScore / 100)}s`} repeatCount="indefinite" />
                  </circle>

                  {/* Match Score Badge */}
                  <g
                    transform={`translate(${midX}, ${midY})`}
                    onClick={() => onSelectIndustry(node)}
                    className="cursor-pointer"
                  >
                    <rect
                      x="-26"
                      y="-12"
                      width="52"
                      height="24"
                      rx="12"
                      fill={isNodeSelected ? '#10b981' : isDark ? '#0f172a' : '#ffffff'}
                      stroke={isNodeSelected ? '#059669' : isDark ? '#334155' : '#cbd5e1'}
                      strokeWidth="1.5"
                      className="transition-all duration-300 hover:scale-110 shadow-sm"
                    />
                    <text
                      x="0"
                      y="4"
                      textAnchor="middle"
                      fill={isNodeSelected ? '#ffffff' : isDark ? '#34d399' : '#047857'}
                      fontSize="11"
                      fontWeight="bold"
                      fontFamily="sans-serif"
                    >
                      {node.matchScore}%
                    </text>
                  </g>
                </g>
              );
            })}

            {/* CENTER NODE */}
            <g
              transform={`translate(${centerX}, ${centerY})`}
              className="cursor-pointer"
              filter="url(#glowCenter)"
            >
              <circle r="48" fill={isDark ? '#0f172a' : '#ffffff'} stroke="#10b981" strokeWidth="3" />
              <circle r="40" fill="url(#lineGradActive)" opacity="0.15" />
              <g transform="translate(-14, -14)">
                <Layers className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
              </g>
              <text
                x="0"
                y="26"
                textAnchor="middle"
                fill={isDark ? '#ffffff' : '#0f172a'}
                fontSize="12"
                fontWeight="bold"
              >
                {selectedMaterial.name}
              </text>
              <text
                x="0"
                y="40"
                textAnchor="middle"
                fill={isDark ? '#94a3b8' : '#64748b'}
                fontSize="9"
              >
                SOURCE MATERIAL
              </text>
            </g>

            {/* INDUSTRY NODES */}
            {nodePositions.map((node) => {
              const isNodeSelected = selectedIndustry?.id === node.id;
              return (
                <g
                  key={`node-${node.id}`}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => onSelectIndustry(node)}
                  className="cursor-pointer transition-transform duration-300 hover:scale-110"
                  filter={isNodeSelected ? 'url(#glowActive)' : undefined}
                >
                  {isNodeSelected && (
                    <circle r="42" fill="none" stroke="#10b981" strokeWidth="2" className="animate-ping opacity-50" />
                  )}

                  <circle
                    r="34"
                    fill={isNodeSelected ? (isDark ? '#022c22' : '#ecfdf5') : (isDark ? '#0f172a' : '#ffffff')}
                    stroke={isNodeSelected ? '#10b981' : isDark ? '#334155' : '#cbd5e1'}
                    strokeWidth={isNodeSelected ? '3' : '2'}
                  />

                  <g transform="translate(-11, -11)">
                    <Building2
                      className={`w-5 h-5 ${isNodeSelected ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-300'}`}
                    />
                  </g>

                  <rect
                    x="-65"
                    y="38"
                    width="130"
                    height="22"
                    rx="6"
                    fill={isDark ? '#0f172a' : '#ffffff'}
                    stroke={isNodeSelected ? '#10b981' : isDark ? '#1e293b' : '#e2e8f0'}
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="53"
                    textAnchor="middle"
                    fill={isNodeSelected ? '#059669' : isDark ? '#e2e8f0' : '#1e293b'}
                    fontSize="10"
                    fontWeight="bold"
                  >
                    {node.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Mobile View */}
        <div className="sm:hidden w-full p-4 space-y-4">
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-center">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 block mb-1">
              Active Source Node
            </span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedMaterial.name}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">{selectedMaterial.category}</p>
          </div>

          <div className="space-y-3">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
              Connected Target Industries ({filteredIndustries.length})
            </span>
            {filteredIndustries.map((ind) => {
              const isSelected = selectedIndustry?.id === ind.id;
              return (
                <div
                  key={ind.id}
                  onClick={() => onSelectIndustry(ind)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-slate-900 dark:text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold">{ind.name}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{ind.sector}</p>
                    </div>
                  </div>
                  <div className="px-2.5 py-1 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 font-bold text-xs border border-emerald-300 dark:border-emerald-500/30">
                    {ind.matchScore}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Legend */}
      <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between text-xs text-slate-600 dark:text-slate-400 gap-3">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500 border border-emerald-300" />
            Source Material Node
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-400 dark:border-slate-600" />
            Industry Sink Node
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-4 h-0.5 bg-gradient-to-r from-emerald-500 to-cyan-500" />
            Knowledge Graph Link
          </span>
        </div>

        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Click any industry node to evaluate match telemetry</span>
        </div>
      </div>
    </div>
  );
};

export default GraphCanvas;
