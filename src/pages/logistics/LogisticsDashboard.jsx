import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  Truck,
  MapPin,
  Clock,
  Zap,
  Leaf,
  CheckCircle2,
  Navigation,
  ShieldCheck,
  Package,
} from 'lucide-react';
import { logisticsService } from '@/services/logisticsService';

export const LogisticsDashboard = () => {
  const [shipments, setShipments] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);

  useEffect(() => {
    fetchLogisticsData();
  }, []);

  const fetchLogisticsData = async () => {
    try {
      const res = await logisticsService.getShipments();
      setShipments(res.data || []);

      const routeRes = await logisticsService.optimizeRoute({
        origin: 'Hyderabad Industrial Cluster',
        destination: 'Bengaluru Recycling Hub',
        weight: 15,
      });
      setRouteInfo(routeRes.data || null);
    } catch (err) {
      console.warn('Failed to load logistics telemetry');
    }
  };

  return (
    <div className="space-y-8 pb-16">
      <Helmet>
        <title>AI Logistics & Transportation Optimization | EcoExchange AI</title>
      </Helmet>

      {/* HEADER BANNER */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold">
            <Truck className="w-3.5 h-3.5" />
            <span>AI Freight Router v4.1</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Logistics & Freight Route Optimization
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            Plan, dispatch, and track low-emission material transport corridors between manufacturing plants and buyer recycling yards.
          </p>
        </div>
      </div>

      {/* OPTIMIZED ROUTE CARD */}
      {routeInfo && (
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <Navigation className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-bold">Active Optimized Corridor</h3>
            </div>
            <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/30">
              Lowest Carbon Path
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700">
              <span className="text-slate-400 block mb-0.5 font-bold uppercase text-[10px]">Distance</span>
              <strong className="text-base text-white font-extrabold">{routeInfo.distanceKm}</strong>
            </div>

            <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700">
              <span className="text-slate-400 block mb-0.5 font-bold uppercase text-[10px]">Est. Transit Time</span>
              <strong className="text-base text-white font-extrabold">{routeInfo.estimatedTime}</strong>
            </div>

            <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700">
              <span className="text-slate-400 block mb-0.5 font-bold uppercase text-[10px]">Fuel Usage</span>
              <strong className="text-base text-emerald-400 font-extrabold">{routeInfo.fuelConsumption}</strong>
            </div>

            <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700">
              <span className="text-slate-400 block mb-0.5 font-bold uppercase text-[10px]">Carbon Emitted</span>
              <strong className="text-base text-teal-400 font-extrabold">{routeInfo.carbonEmitted}</strong>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE SHIPMENTS LIST */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">Active Material Shipments</h3>
        <div className="space-y-3">
          {shipments.map((shp) => (
            <div
              key={shp.id}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
            >
              <div>
                <span className="font-extrabold text-slate-900 dark:text-white text-sm block">
                  {shp.id} • {shp.dealNumber}
                </span>
                <span className="text-slate-500 block mt-0.5">
                  {shp.origin} ➔ {shp.destination}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div>
                  <span className="text-slate-400 text-[10px] block uppercase font-bold">Vehicle & Driver</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{shp.vehicleNumber} ({shp.driverName})</span>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                  {shp.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LogisticsDashboard;
