import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, MapPin, Building2, Eye, Send, Leaf } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const MaterialCard = ({ material, onView, onRequest, onToggleFavorite, isFavorite }) => {
  const navigate = useNavigate();

  // Normalize API and database properties
  const title = material.title || material.name || material.material_title || 'Industrial Feedstock';
  const category = material.category || 'Recycled Feedstock';
  const price = material.price ? (typeof material.price === 'number' ? `₹${material.price.toLocaleString()}` : String(material.price).startsWith('₹') ? material.price : `₹${material.price}`) : 'Price on Request';
  const companyName = material.companyName || material.company_name || material.manufacturer || material.company?.company_name || 'Verified Supplier';
  const location = material.city || material.location || 'Hyderabad, TS';
  const distance = material.distance || material.distanceText || (material.distanceKm ? `${material.distanceKm} km` : null);
  const quantity = material.quantity ? `${material.quantity} ${material.unit || 'Tons'}` : 'Stock Available';
  const quality = material.qualityGrade || material.quality_grade || material.quality || 'Grade A';
  const carbonSavings = material.carbonSavings || material.carbon_saved || material.carbon_savings || (material.quantity ? `${(parseFloat(material.quantity) * 1.8).toFixed(1)} t` : 'Verified');
  const aiScore = material.score || material.aiMatchScore || material.overallScore || null;
  const imageUrl =
    material.image ||
    material.image_url ||
    (Array.isArray(material.images) && material.images[0]?.url) ||
    (Array.isArray(material.images) && typeof material.images[0] === 'string' ? material.images[0] : null) ||
    'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&q=80&w=600';



  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4 }}
      className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between overflow-hidden group h-full"
    >
      {/* Top Media / Thumbnail */}
      <div className="relative h-44 bg-slate-900 overflow-hidden">
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />

        {/* Favorite Button Overlay */}
        <button
          onClick={() => onToggleFavorite && onToggleFavorite(material.id)}
          className={`absolute top-3 right-3 p-2.5 rounded-2xl backdrop-blur-md transition-all cursor-pointer ${
            isFavorite
              ? 'bg-rose-500 text-white shadow-md'
              : 'bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:bg-white hover:text-rose-600'
          }`}
          aria-label="Toggle Favorite"
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        {/* AI Match Overlay Badge */}
        {aiScore && (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/90 text-white backdrop-blur-md rounded-full text-xs font-bold shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{typeof aiScore === 'number' ? `${aiScore}%` : String(aiScore).includes('%') ? aiScore : `${aiScore}%`} AI Match</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-md border border-emerald-100 dark:border-emerald-900 truncate max-w-[150px]">
              {category}
            </span>
            <span className="text-xs font-extrabold text-slate-900 dark:text-white shrink-0">{price}</span>
          </div>

          <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug truncate">
            {title}
          </h3>

          <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 font-medium">
            <div className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate font-extrabold text-slate-700 dark:text-slate-300">
                {companyName}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1 truncate max-w-[160px]">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{location}{distance ? ` (${distance})` : ''}</span>
              </span>
              <span className="font-bold text-slate-700 dark:text-slate-300 shrink-0">{quantity}</span>
            </div>
          </div>
        </div>

        {/* Carbon Savings Tag */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
          <span className="flex items-center gap-1">
            <Leaf className="w-3.5 h-3.5 text-emerald-500" />
            <span>Save {carbonSavings} CO₂</span>
          </span>
          <span className="text-slate-400 dark:text-slate-500 font-normal">Grade: {quality}</span>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button
            onClick={() => onView && onView(material)}
            className="py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Details</span>
          </button>
          <button
            onClick={() => onRequest && onRequest(material)}
            className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Request</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default MaterialCard;
