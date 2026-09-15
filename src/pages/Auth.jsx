import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, Sparkles, Network, BarChart3, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';

export const Auth = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-10 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10 my-auto">
        {/* LEFT SIDE (Split-Screen Left: Branding & Feature Bullets) */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="lg:col-span-5 flex flex-col justify-between space-y-8 p-6"
        >
          {/* EcoExchange AI Branding */}
          <Link to="/" className="inline-flex items-center gap-3 group focus:outline-none">
            <BrandLogo size="lg" className="group-hover:scale-105 transition-transform" />
            <div className="flex flex-col">
              <span className="font-bold text-xl text-slate-900 leading-tight">
                Eco<span className="text-blue-600">Exchange</span>{' '}
                <span className="text-emerald-600 font-semibold text-xs bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  AI
                </span>
              </span>
              <span className="text-[10px] font-medium tracking-widest text-slate-500 uppercase">
                Industrial Waste Exchange
              </span>
            </div>
          </Link>

          {/* Short Description */}
          <div className="space-y-4">
            <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 leading-tight">
              Transform Industrial Waste Into Sustainable Opportunities
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">
              Join thousands of verified manufacturers and buyers utilizing artificial intelligence to create profitable circular economies.
            </p>
          </div>

          {/* Three Feature Bullets */}
          <div className="space-y-4 pt-2">
            {[
              { title: 'AI Material Matching', icon: Sparkles },
              { title: 'Smart Industry Network', icon: Network },
              { title: 'Sustainability Analytics', icon: BarChart3 },
            ].map((item, idx) => {
              const IconComponent = item.icon;
              return (
                <div key={idx} className="flex items-center gap-3.5 bg-white/60 backdrop-blur-sm p-3.5 rounded-2xl border border-slate-200/60 shadow-xs">
                  <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <span className="text-slate-800 font-semibold text-sm">{item.title}</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 ml-auto" />
                </div>
              );
            })}
          </div>

          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} EcoExchange AI. All rights reserved.
          </p>
        </motion.div>

        {/* RIGHT SIDE (Split-Screen Right: Login Form) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
          className="lg:col-span-7 flex justify-center"
        >
          <div className="bg-white/80 backdrop-blur-xl border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-2xl shadow-slate-200/60 w-full max-w-md">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Welcome Back</h2>
                <p className="text-xs text-slate-500 mt-1">Sign in to your EcoExchange account</p>
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Login Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 focus:outline-none focus:ring-4 focus:ring-emerald-300"
              >
                <span>Login</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              {/* Register link (UI only) */}
              <p className="text-center text-xs text-slate-500 pt-2">
                Don't have an account?{' '}
                <button
                  type="button"
                  className="text-emerald-600 font-bold hover:underline focus:outline-none"
                >
                  Register
                </button>
              </p>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;
