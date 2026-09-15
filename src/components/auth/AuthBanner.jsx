import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, MessageSquare, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { API_BASE_URL } from '@/services/api';
import { BrandLogo } from '@/components/common/BrandLogo';

export const AuthBanner = () => {
  const [liveStats, setLiveStats] = useState({
    totalTons: 0,
    activeListings: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const matRes = await fetch(`${API_BASE_URL}/materials`).then((r) => (r.ok ? r.json() : { data: [] }));
        const materials = Array.isArray(matRes?.data) ? matRes.data : [];
        const total = materials.reduce((acc, m) => acc + (parseFloat(m.quantity) || 0), 0);
        setLiveStats({
          totalTons: Math.round(total),
          activeListings: materials.length,
        });
      } catch (e) {}
    };
    fetchStats();
  }, []);

  return (
    <div className="relative w-full h-full min-h-[300px] lg:min-h-[640px] rounded-3xl overflow-hidden bg-slate-900 text-white p-8 lg:p-12 flex flex-col justify-between shadow-2xl border border-slate-800/80">
      {/* Background Decorative Gradients & Mesh */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-24 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 w-80 h-80 bg-teal-500/15 rounded-full blur-3xl" />
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(#ffffff 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      {/* Header / Brand Logo */}
      <div className="relative z-10 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-xl p-1">
          <BrandLogo size="lg" className="transition-transform group-hover:scale-105" />
          <div className="flex flex-col">
            <span className="font-heading font-bold text-xl tracking-tight text-white">
              Eco<span className="text-emerald-400">Exchange</span> <span className="text-xs text-blue-400 font-semibold bg-blue-950/80 px-1.5 py-0.5 rounded border border-blue-800">AI</span>
            </span>
            <span className="text-[10px] font-medium tracking-widest text-slate-400 uppercase">
              Industrial Waste Exchange
            </span>
          </div>
        </Link>
        <Link 
          to="/" 
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 px-3.5 py-2 rounded-xl transition-all border border-slate-700/60 backdrop-blur-md"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Link>
      </div>

      {/* Middle Hero Graphics / Animated Elements */}
      <div className="relative z-10 my-8 hidden md:flex flex-col gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="p-5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 shadow-xl max-w-md"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-300 uppercase tracking-wider">AI Waste Matching Engine</span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed font-normal">
            "Connecting verified industrial waste generators with circular manufacturers in real-time."
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex gap-4"
        >
          <div className="p-4 rounded-xl bg-slate-800/60 backdrop-blur-md border border-slate-700/60 flex-1">
            <div className="flex items-center gap-1.5 text-emerald-400 mb-1">
              <Zap className="w-4 h-4" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Live Inventory</span>
            </div>
            <div className="text-2xl font-extrabold text-white font-heading">
              {liveStats.totalTons} <span className="text-sm font-semibold text-emerald-400">Tons</span>
            </div>
            <div className="text-xs text-slate-400">{liveStats.activeListings} Active Listings</div>
          </div>
          <div className="p-4 rounded-xl bg-slate-800/60 backdrop-blur-md border border-slate-700/60 flex-1">
            <div className="flex items-center gap-1.5 text-blue-400 mb-1">
              <MessageSquare className="w-4 h-4" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Direct Deals</span>
            </div>
            <div className="text-2xl font-extrabold text-white font-heading">
              P2P <span className="text-sm font-semibold text-blue-400">Direct</span>
            </div>
            <div className="text-xs text-slate-400">Live Chat & Direct Offers</div>
          </div>
        </motion.div>
      </div>

      {/* Footer Branding Text */}
      <div className="relative z-10 pt-4">
        <h3 className="text-2xl font-bold font-heading text-white mb-2">
          Empowering Sustainable Industry
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed max-w-md">
          Join thousands of verified enterprise manufacturers and certified recyclers accelerating net-zero sustainability goals.
        </p>
      </div>
    </div>
  );
};

export default AuthBanner;
