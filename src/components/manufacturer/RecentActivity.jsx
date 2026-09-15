import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Eye, Loader2 } from 'lucide-react';
import { NotificationPanel } from '@/components/manufacturer/NotificationPanel';
import { wasteService } from '@/services/wasteService';
import { useNavigate } from 'react-router-dom';

const statusStyles = {
  Matched: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  Pending: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  Analyzing: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  Active: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
};

export const RecentActivity = () => {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLiveActivity();
  }, []);

  const fetchLiveActivity = async () => {
    setLoading(true);
    try {
      const res = await wasteService.getMyListings();
      const rawData = res.data || res || [];
      const formatted = Array.isArray(rawData) ? rawData.map((item) => ({
        id: item.id,
        material: item.title || item.material || 'Industrial Waste',
        quantity: `${item.quantity || 0} ${item.unit || 'Tons'}`,
        status: item.status || 'Active',
        date: item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Recently',
      })) : [];
      setActivities(formatted.slice(0, 5));
    } catch (err) {
      console.warn('Failed to load real waste listings for activity component');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Recent Activity Table (2 cols on desktop) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Recent Waste Activity</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Overview of recent waste listings and status updates</p>
            </div>
            <button className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 transition-colors">
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                  <th className="pb-3 px-3">Material</th>
                  <th className="pb-3 px-3">Quantity</th>
                  <th className="pb-3 px-3">Status</th>
                  <th className="pb-3 px-3">Date</th>
                  <th className="pb-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-400">
                      <div className="flex items-center justify-center gap-2 text-xs">
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                        <span>Loading live waste activity...</span>
                      </div>
                    </td>
                  </tr>
                ) : activities.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-xs font-semibold text-slate-400">
                      No waste activity found. Upload waste to track activity.
                    </td>
                  </tr>
                ) : (
                  activities.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-4 px-3 font-semibold text-slate-900 dark:text-white">{row.material}</td>
                      <td className="py-4 px-3 text-slate-600 dark:text-slate-300">{row.quantity}</td>
                      <td className="py-4 px-3">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${statusStyles[row.status] || statusStyles.Active}`}>
                          {row.status}
                        </span>
                      </td>
                      <td className="py-4 px-3 text-slate-500 dark:text-slate-400 text-xs">{row.date}</td>
                      <td className="py-4 px-3 text-right">
                        <button
                          onClick={() => navigate('/manufacturer/listings')}
                          className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-600 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/40 transition-all cursor-pointer"
                          aria-label={`View details for ${row.material}`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      {/* Notification Panel (1 col on desktop) */}
      <NotificationPanel />
    </div>
  );
};

export default RecentActivity;
