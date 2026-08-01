import React from 'react';
import { Link } from 'react-router-dom';
import { Recycle, Mail, Shield, Globe } from 'lucide-react';
import { FaGithub, FaTwitter, FaLinkedin } from 'react-icons/fa6';
import { Container } from './Container';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0F172A] text-white pt-16 pb-12 border-t border-slate-800">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800/80">
          {/* Brand & Summary */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#22C55E]/10 border border-[#22C55E]/20 flex items-center justify-center text-[#22C55E]">
                <Recycle className="w-5 h-5" />
              </div>
              <span className="font-heading font-bold text-xl text-white tracking-tight">
                Eco<span className="text-[#2563EB]">Exchange</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              An enterprise platform matching industrial waste streams with recycling & manufacturing demand using Graph Neural AI and location intelligence.
            </p>
            <div className="flex items-center gap-3 mt-2 text-slate-400">
              <a href="#" className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center hover:bg-[#2563EB] hover:text-white transition-colors" aria-label="GitHub">
                <FaGithub className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center hover:bg-[#2563EB] hover:text-white transition-colors" aria-label="LinkedIn">
                <FaLinkedin className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center hover:bg-[#2563EB] hover:text-white transition-colors" aria-label="Twitter">
                <FaTwitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-heading">
              Navigation
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-slate-300">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Platform</Link></li>
              <li><Link to="/features" className="hover:text-white transition-colors">AI Features</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-heading">
              Resources
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-slate-300">
              <li><a href="#" className="hover:text-white transition-colors">Industrial Taxonomy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Carbon Calculation API</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Graph Symbiosis Whitepaper</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Security & Compliance</a></li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-heading">
              Contact
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#22C55E]" />
                <span>support@ecoexchange.ai</span>
              </li>
              <li className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#2563EB]" />
                <span>Global Enterprise Exchange</span>
              </li>
              <li className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>ISO 14001 Compliant</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} EcoExchange AI Platform. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-slate-200 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-200 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-200 transition-colors">Cookie Preferences</a>
          </div>
        </div>
      </Container>
    </footer>
  );
};
