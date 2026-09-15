import React from 'react';
import { motion } from 'framer-motion';
import { PlayCircle, Video, Clock } from 'lucide-react';

const tutorials = [
  {
    id: 1,
    title: 'Platform Overview & Navigation',
    duration: '4:15 min',
    category: 'Getting Started',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
    description: 'Learn the fundamentals of switching portals, managing notifications, and using the global search command palette.',
  },
  {
    id: 2,
    title: 'Uploading Industrial Waste Batches',
    duration: '3:40 min',
    category: 'Manufacturer',
    thumbnail: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&auto=format&fit=crop&q=80',
    description: 'Walkthrough of listing secondary byproducts, setting purity standards, and configuring price expectations.',
  },
  {
    id: 3,
    title: 'AI Matching Engine & Similarity Graph',
    duration: '5:20 min',
    category: 'AI Graph',
    thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80',
    description: 'Deep dive into vector graph topology, chemical compatibility scores, and cross-industry recommendations.',
  },
  {
    id: 4,
    title: 'Secondary Material Marketplace Procurement',
    duration: '4:05 min',
    category: 'Buyer Portal',
    thumbnail: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&auto=format&fit=crop&q=80',
    description: 'How buyers filter materials by distance and quality grade, save favorites, and issue purchase request cards.',
  },
  {
    id: 5,
    title: 'Deal Management & Escrow Vault Settlement',
    duration: '6:10 min',
    category: 'Escrow Vault',
    thumbnail: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80',
    description: 'Step-by-step escrow payment locking, freight dispatch tracking, and invoice clearance verification.',
  },
  {
    id: 6,
    title: 'Analytics & ESG Executive Carbon Auditing',
    duration: '3:55 min',
    category: 'ESG Reporting',
    thumbnail: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=80',
    description: 'Generating PDF carbon avoidance certificates and reviewing circular economy landfill diversion statistics.',
  },
];

export const TutorialSection = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Video className="w-5 h-5 text-emerald-500" />
          Video Walkthroughs & Masterclasses
        </h2>
        <span className="text-xs font-bold text-slate-400">6 HD Tutorials</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tutorials.map((tut, idx) => (
          <motion.div
            key={tut.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-all"
          >
            {/* Video Thumbnail Box */}
            <div className="relative h-40 bg-slate-900 overflow-hidden cursor-pointer">
              <img
                src={tut.thumbnail}
                alt={tut.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <PlayCircle className="w-7 h-7 fill-current" />
                </div>
              </div>

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-[10px] font-extrabold">
                <span className="bg-slate-900/80 backdrop-blur-sm px-2 py-0.5 rounded border border-white/20">
                  {tut.category}
                </span>
                <span className="flex items-center gap-1 bg-slate-900/80 backdrop-blur-sm px-2 py-0.5 rounded border border-white/20">
                  <Clock className="w-3 h-3 text-emerald-400" />
                  {tut.duration}
                </span>
              </div>
            </div>

            {/* Video Meta Info */}
            <div className="p-4 space-y-2">
              <h3 className="text-xs font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                {tut.title}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {tut.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default TutorialSection;
