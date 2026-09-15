import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, HardDrive, Database, Server, Activity, CheckCircle2 } from 'lucide-react';

export const SystemHealth = () => {
  const metrics = [
    { title: 'CPU Usage', value: 34, status: 'Optimal', color: 'bg-emerald-500' },
    { title: 'Memory Usage', value: 62, status: 'Normal', color: 'bg-blue-500' },
    { title: 'Database (PostgreSQL)', value: 99.9, status: 'Healthy', color: 'bg-emerald-500' },
    { title: 'Neo4j Graph Database', value: 99.8, status: 'Synced', color: 'bg-teal-500' },
    { title: 'API Gateway Health', value: 99.99, status: '200 OK', color: 'bg-indigo-500' },
    { title: 'Server Status & Uptime', value: 100, status: '99.99% Uptime', color: 'bg-purple-500' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6"
    >
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-400" />
          <h3 className="text-lg font-black tracking-tight">System Infrastructure Health</h3>
        </div>
        <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-bold flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          All Services Operational
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {metrics.map((item, idx) => (
          <div key={idx} className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-300">{item.title}</span>
              <span className="text-emerald-400">{item.status}</span>
            </div>

            <div className="space-y-1">
              <div className="w-full h-2 rounded-full bg-slate-700 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${item.value}%` }}
                  transition={{ duration: 1, delay: idx * 0.1 }}
                  className={`h-full rounded-full ${item.color}`}
                />
              </div>
              <div className="text-[10px] font-semibold text-slate-400 text-right">
                {item.value}% Capacity
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default SystemHealth;
