import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image, X } from 'lucide-react';

const defaultImages = [
  { id: 1, title: 'Main Stamping & Processing Plant', category: 'Factory', url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&auto=format&fit=crop&q=80' },
  { id: 2, title: 'Consolidated Waste Sorting Terminal', category: 'Warehouse', url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&auto=format&fit=crop&q=80' },
  { id: 3, title: 'Certified Steel Scrap Inventory', category: 'Materials', url: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=600&auto=format&fit=crop&q=80' },
  { id: 4, title: 'Logistics Fleet Dispatch Depot', category: 'Fleet', url: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=600&auto=format&fit=crop&q=80' },
];

export const CompanyGallery = ({ gallery = defaultImages }) => {
  const [selectedImg, setSelectedImg] = useState(null);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
          <Image className="w-4 h-4 text-emerald-500" />
          Facility & Operations Gallery ({gallery.length})
        </h3>
        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          Verified Images
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {gallery.map((img) => (
          <motion.div
            key={img.id}
            whileHover={{ scale: 1.02 }}
            onClick={() => setSelectedImg(img)}
            className="group relative h-48 rounded-2xl overflow-hidden cursor-pointer border border-slate-200/60 dark:border-slate-800 shadow-sm"
          >
            <img
              src={img.url}
              alt={img.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />

            <div className="absolute bottom-3 left-3 right-3 space-y-1">
              <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-emerald-500 text-white">
                {img.category}
              </span>
              <h4 className="text-xs font-extrabold text-white line-clamp-1">
                {img.title}
              </h4>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImg && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedImg(null)}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative max-w-3xl w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl z-10 p-2"
            >
              <button
                onClick={() => setSelectedImg(null)}
                className="absolute top-4 right-4 p-2 bg-slate-800/80 text-white rounded-xl z-20 hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>

              <img
                src={selectedImg.url}
                alt={selectedImg.title}
                className="w-full h-96 object-cover rounded-2xl"
              />

              <div className="p-4">
                <span className="text-xs font-bold text-emerald-400 uppercase">
                  {selectedImg.category}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">
                  {selectedImg.title}
                </h3>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CompanyGallery;
