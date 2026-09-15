import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, ChevronDown, Sparkles } from 'lucide-react';

const faqs = [
  { id: 1, category: 'General', question: 'What is EcoExchange AI platform?', answer: 'EcoExchange AI is an enterprise B2B circular economy platform connecting industrial waste producers with secondary buyers through AI-driven material matching and escrow settlement.' },
  { id: 2, category: 'General', question: 'How do I switch between Manufacturer, Buyer, and Admin portals?', answer: 'Use the Portal Switcher located at the top of the Sidebar to seamlessly toggle between Manufacturer, Buyer, and Admin views.' },
  { id: 3, category: 'General', question: 'Is EcoExchange AI compliant with environmental regulations?', answer: 'Yes. All listings and participants undergo State PCB, ISO 14001, and GST verification before transacting.' },
  { id: 4, category: 'Manufacturer', question: 'How do I upload new industrial waste listings?', answer: 'Navigate to "Upload Waste" from the sidebar, fill in material type, purity grade, monthly volume, photos, and price expectations.' },
  { id: 5, category: 'Manufacturer', question: 'Can I edit or deactivate an existing waste listing?', answer: 'Yes. Go to "My Listings", select any active batch card, and click "Edit" or "Deactivate" to pause incoming requests.' },
  { id: 6, category: 'Manufacturer', question: 'How does the AI Recommendation Engine calculate compatibility?', answer: 'Our vector graph engine compares chemical purity, moisture content, tensile grade, and transport distance to calculate similarity scores.' },
  { id: 7, category: 'Buyer', question: 'How do I submit a purchase request for a material listing?', answer: 'Browse the Marketplace, click "Request" on any material card, specify desired tonnage, pickup date, and click "Submit Request".' },
  { id: 8, category: 'Buyer', question: 'Can I save preferred materials to my Favorites list?', answer: 'Yes. Click the heart icon on any material card in the Marketplace to save it to your Favorites page.' },
  { id: 9, category: 'Buyer', question: 'What quality guarantees are provided for purchased scrap?', answer: 'Every listing contains audited lab purity certificates. Escrow funds are only released after weighing bridge and quality verification.' },
  { id: 10, category: 'Deals & Escrow', question: 'How does the Escrow Vault protect transaction funds?', answer: 'Buyer funds are locked in an escrow account upon request acceptance and are disbursed to the seller only after confirmed delivery.' },
  { id: 11, category: 'Deals & Escrow', question: 'What happens if there is a weight or purity discrepancy at delivery?', answer: 'You can raise a dispute via the Deal Detail modal. Our compliance audit team holds escrow release pending third-party re-testing.' },
  { id: 12, category: 'Deals & Escrow', question: 'Can I download official GST invoices and weighing slips?', answer: 'Yes. Click "Generate Escrow Invoice" or "View Shipment Tracker" inside the Deal Center to download PDF records.' },
  { id: 13, category: 'AI Matching', question: 'How accurate are the AI Match percentage scores?', answer: 'Our match engine delivers 96%+ accuracy based on historical furnace melt specs and verified secondary feedstock parameters.' },
  { id: 14, category: 'AI Matching', question: 'How do I explore cross-industry waste recommendations?', answer: 'Open the "AI Graph Explorer" to visualize interconnected node clusters across automotive, steel, construction, and cement sectors.' },
  { id: 15, category: 'Notifications', question: 'How do I configure my notification preferences?', answer: 'Visit the Notifications page, click "Preferences", and toggle alerts for deal updates, buyer messages, and AI recommendations.' },
  { id: 16, category: 'Analytics', question: 'How are carbon savings (CO2e) calculated for my company?', answer: 'Carbon savings are calculated using standard IPCC emission factors comparing secondary material recycling against primary virgin extraction.' },
  { id: 17, category: 'Analytics', question: 'Can I export carbon reduction reports for corporate ESG audits?', answer: 'Yes. Go to Analytics or Admin Reports and click "Download ESG Executive Report" in PDF or CSV format.' },
  { id: 18, category: 'Admin', question: 'How do administrators verify new corporate registrations?', answer: 'Admins review submitted GST, Pollution Control Board clearance numbers, and corporate registration IDs under "Corporate Oversight".' },
  { id: 19, category: 'Admin', question: 'What tools are available for monitoring AI engine health?', answer: 'Admins use the "AI Engine Monitor" dashboard to observe vector latency, match confidence distributions, and graph node health.' },
  { id: 20, category: 'Support', question: 'How do I contact EcoExchange support for urgent assistance?', answer: 'Use the Contact Support form at the bottom of the Help Center or launch the floating AI Assistant for instant platform guidance.' },
];

export const FAQSection = ({ filterQuery = '' }) => {
  const [openId, setOpenId] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'General', 'Manufacturer', 'Buyer', 'Deals & Escrow', 'AI Matching', 'Analytics'];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCat = selectedCategory === 'All' || faq.category === selectedCategory;
    const matchesSearch =
      !filterQuery.trim() ||
      faq.question.toLowerCase().includes(filterQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(filterQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-500" />
            Frequently Asked Questions ({faqs.length}+ FAQs)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Instant answers for manufacturers, buyers, escrow rules, and AI graph capabilities.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* FAQ Accordion List */}
      <div className="space-y-3">
        {filteredFaqs.map((faq) => {
          const isOpen = openId === faq.id;

          return (
            <div
              key={faq.id}
              className={`rounded-2xl border transition-all overflow-hidden ${
                isOpen
                  ? 'bg-slate-50/80 dark:bg-slate-800/50 border-emerald-300 dark:border-emerald-700 shadow-sm'
                  : 'bg-white dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <button
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="w-full p-4 text-left flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-slate-900 dark:text-white"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 shrink-0">
                    {faq.category}
                  </span>
                  <span>{faq.question}</span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-300 ${
                    isOpen ? 'rotate-180 text-emerald-500' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="px-4 pb-4 pt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/40 dark:border-slate-700/40 mt-1">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FAQSection;
