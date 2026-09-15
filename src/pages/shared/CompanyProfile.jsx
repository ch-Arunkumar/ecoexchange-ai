import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import {
  Building2,
  Phone,
  Mail,
  Globe,
  Clock,
  Sparkles,
  MapPin,
  CheckCircle2,
  ArrowUpRight,
  ShieldCheck,
  Handshake,
  Loader2,
} from 'lucide-react';
import CompanyHero from '@/components/company/CompanyHero';
import AboutCompany from '@/components/company/AboutCompany';
import CompanyStatistics from '@/components/company/CompanyStatistics';
import MaterialPortfolio from '@/components/company/MaterialPortfolio';
import Certifications from '@/components/company/Certifications';
import SustainabilityMetrics from '@/components/company/SustainabilityMetrics';
import CompanyGallery from '@/components/company/CompanyGallery';
import CompanyReviews from '@/components/company/CompanyReviews';
import { companyService } from '@/services/companyService';

export const CompanyProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCompany();
  }, [id]);

  const fetchCompany = async () => {
    setLoading(true);
    try {
      if (id && !isNaN(Number(id))) {
        const res = await companyService.getCompany(id);
        const data = res.data || res;
        setCompany(formatCompanyData(data));
      } else {
        const res = await companyService.getCompanies();
        const list = res.data || res || [];
        if (Array.isArray(list) && list.length > 0) {
          setCompany(formatCompanyData(list[0]));
        } else {
          setCompany(formatCompanyData(null));
        }
      }
    } catch (err) {
      setCompany(formatCompanyData(null));
    } finally {
      setLoading(false);
    }
  };

  const formatCompanyData = (raw) => {
    if (!raw) {
      return null;
    }

    return {
      id: raw.id,
      name: raw.company_name || raw.name || 'Organization',
      industry: raw.industry || 'Industrial Sector',
      rating: 5.0,
      reviewCount: 0,
      location: [raw.city, raw.state, raw.country || 'India'].filter(Boolean).join(', ') || 'India',
      memberSince: raw.created_at ? new Date(raw.created_at).getFullYear().toString() : '2026',
      overview: raw.description || `${raw.company_name || 'Organization'} is a registered entity on EcoExchange AI.`,
      description: raw.description || 'Verified industrial entity participating in circular waste and secondary material resource exchange.',
      coreIndustries: [raw.industry || 'Industrial Manufacturing'].filter(Boolean),
      capacity: 'Commercial Scale Feedstock',
      stats: {
        yearsInBusiness: 'Verified Partner',
        totalListings: '0',
        successfulDeals: '0',
        wasteReused: '0 Tons',
        co2Saved: '0.0 CO2e',
        repeatBuyers: 'N/A',
        aiAccuracy: 'Active',
      },
      materials: [],
      contact: {
        phone: raw.phone || 'Not provided',
        email: raw.email || 'Not provided',
        website: raw.website || 'Not provided',
        hours: 'Mon - Fri: 09:00 AM - 06:00 PM IST',
      },
      primaryMaterials: [raw.industry || 'Secondary Feedstock'].filter(Boolean),
      avgAIMatch: 'Active',
      recentDeals: [],
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center max-w-xl mx-auto space-y-4 shadow-sm my-12">
        <Building2 className="w-12 h-12 text-slate-400 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Organization Not Found</h2>
        <p className="text-sm text-slate-500">No verified organization profile exists for this record.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      <Helmet>
        <title>{company.name} - Public Company Profile | EcoExchange AI</title>
        <meta
          name="description"
          content={`Explore verified corporate profile, material portfolio, certifications, and circular metrics for ${company.name}.`}
        />
      </Helmet>

      {/* HERO HEADER */}
      <CompanyHero company={company} />

      {/* MAIN TWO-COLUMN RESPONSIVE LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT MAIN CONTENT (8 Cols Desktop) */}
        <div className="lg:col-span-8 space-y-8">
          {/* Section 1: About Company */}
          <AboutCompany company={company} />

          {/* Section 2: Business Statistics */}
          <CompanyStatistics stats={company.stats} />

          {/* Section 3: Material Portfolio */}
          <MaterialPortfolio materials={company.materials} />

          {/* Section 4: Certifications */}
          <Certifications />

          {/* Section 5: Sustainability Metrics */}
          <SustainabilityMetrics />

          {/* Section 6: Company Gallery */}
          <CompanyGallery />

          {/* Section 7: Customer Reviews */}
          <CompanyReviews />
        </div>

        {/* RIGHT SIDEBAR (4 Cols Desktop) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Company Summary Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 pb-3 border-b border-slate-100 dark:border-slate-800">
              Quick Company Summary
            </h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Headquarters</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{company.location}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Phone</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{company.contact?.phone}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Email</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{company.contact?.email}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Globe className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Website</span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{company.contact?.website}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">Business Hours</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">{company.contact?.hours}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1.5">
                  Primary Materials Handled
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {company.primaryMaterials?.map((pm) => (
                    <span
                      key={pm}
                      className="text-[11px] font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-xl"
                    >
                      {pm}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span className="text-xs font-bold text-purple-950 dark:text-purple-200">Average AI Match</span>
                </div>
                <span className="text-sm font-black text-purple-600 dark:text-purple-400">{company.avgAIMatch}</span>
              </div>
            </div>
          </div>

          {/* Recent Deals Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
              <Handshake className="w-4 h-4 text-emerald-500" />
              Recent Exchange Deals
            </h3>

            <div className="space-y-3">
              {company.recentDeals?.map((d) => (
                <div
                  key={d.id}
                  onClick={() => navigate('/deals')}
                  className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-all cursor-pointer flex items-center justify-between gap-2 group"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                        {d.id}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{d.material}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 block mt-0.5">{d.buyer}</span>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 block">{d.price}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-500 transition-colors ml-auto mt-0.5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyProfile;
