import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Search, HelpCircle, BookOpen, Video, Mail, Sparkles } from 'lucide-react';
import DocumentationCards from '@/components/help/DocumentationCards';
import FAQSection from '@/components/help/FAQSection';
import TutorialSection from '@/components/help/TutorialSection';
import QuickTips from '@/components/help/QuickTips';
import ContactSupport from '@/components/help/ContactSupport';
import AIAssistantWidget from '@/components/help/AIAssistantWidget';

export const HelpCenter = () => {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="space-y-8 pb-16">
      <Helmet>
        <title>Help Center & Documentation | EcoExchange AI</title>
        <meta
          name="description"
          content="Find platform guides, video tutorials, 20+ FAQs, contact support, and AI navigation assistant."
        />
      </Helmet>

      {/* PAGE HEADER & SEARCH BAR */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 text-white shadow-2xl space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-extrabold text-emerald-400 border border-white/20">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Platform Support Desk</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Help Center & Documentation
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Find answers, video tutorials, platform documentation, and circular economy best practices instantly.
          </p>
        </div>

        {/* Large Search Input */}
        <div className="relative max-w-2xl z-10">
          <Search className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="How to upload waste? How AI recommendations work? Contact buyers..."
            className="w-full pl-12 pr-4 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-sm font-bold text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        {/* Popular Help Topics */}
        <div className="flex items-center gap-2 flex-wrap text-xs text-slate-300 pt-1 z-10 relative">
          <span className="font-extrabold text-emerald-400">Popular:</span>
          {['Upload Waste', 'AI Matching', 'Escrow Vault', 'Contact Buyers', 'ESG Reports'].map((topic) => (
            <button
              key={topic}
              onClick={() => setSearchQuery(topic)}
              className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium transition-colors border border-white/10"
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: Documentation Cards */}
      <DocumentationCards />

      {/* SECTION 2: Quick Tips & Best Practices */}
      <QuickTips />

      {/* SECTION 3: Frequently Asked Questions (20+ FAQs) */}
      <FAQSection filterQuery={searchQuery} />

      {/* SECTION 4: Video Tutorials */}
      <TutorialSection />

      {/* SECTION 5: Contact Enterprise Support */}
      <ContactSupport />

      {/* SECTION 6: Floating AI Assistant Widget */}
      <AIAssistantWidget />
    </div>
  );
};

export default HelpCenter;
