import React, { useRef, useState, useEffect } from 'react';
import { motion, useInView, type Variants } from 'framer-motion';
import { ShieldCheck, Factory, Building } from 'lucide-react';
import { Container } from '@/layout/Container';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { API_BASE_URL } from '@/services/api';

interface CompanyItem {
  id: number;
  name: string;
  industry: string;
  status: string;
}

export const TrustedCompanies: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-50px' });
  const [companies, setCompanies] = useState<CompanyItem[]>([]);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/companies`);
        if (res.ok) {
          const json = await res.json();
          const list = json.data || [];
          if (Array.isArray(list) && list.length > 0) {
            setCompanies(
              list.slice(0, 6).map((c: any) => ({
                id: c.id,
                name: c.company_name || c.name || 'Enterprise Partner',
                industry: c.industry || 'Manufacturing',
                status: c.verification_status || 'Verified Partner',
              }))
            );
          }
        }
      } catch (e) {
        console.warn('Failed to load companies for home showcase');
      }
    };

    fetchCompanies();
  }, []);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: 'easeOut' },
    },
  };

  if (!companies || companies.length === 0) {
    return null;
  }

  return (
    <section ref={sectionRef} className="w-full bg-white dark:bg-slate-900 py-20 lg:py-28 border-t border-slate-200/80 dark:border-slate-800 relative overflow-hidden transition-colors duration-300">
      <Container>
        {/* Section Header */}
        <SectionTitle
          badge="Enterprise Network"
          title="Trusted by Leading Industries"
          subtitle="Manufacturers and recycling partners are building a smarter circular economy with EcoExchange AI."
          center
        />

        {/* Company Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10 lg:mt-16"
        >
          {companies.map((company) => {
            return (
              <motion.div
                key={company.id}
                variants={cardVariants}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="group relative bg-white dark:bg-slate-900 p-7 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md hover:shadow-xl hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300 flex items-start gap-4"
              >
                {/* Company Logo Icon Circle */}
                <motion.div
                  whileHover={{ rotate: 6, scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                  className="w-12 h-12 rounded-2xl border bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white flex items-center justify-center shrink-0 shadow-xs"
                >
                  <Factory className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </motion.div>

                {/* Company Details */}
                <div className="flex flex-col flex-grow">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white leading-snug group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      {company.name}
                    </h3>
                  </div>

                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                    Industry: {company.industry}
                  </span>

                  {/* Green Verification Badge */}
                  <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{company.status}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </Container>
    </section>
  );
};

export default TrustedCompanies;
