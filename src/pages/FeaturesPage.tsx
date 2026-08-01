import React from 'react';
import { Container } from '@/layout/Container';
import { Section } from '@/layout/Section';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { Card } from '@/components/ui/Card';
import { Cpu, Network, MapPin, BarChart3 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

export const FeaturesPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Features | AI Industrial Waste Exchange</title>
      </Helmet>
      <Section padding="lg">
        <Container>
          <SectionTitle
            badge="Platform Architecture"
            title="Enterprise AI Features"
            subtitle="Engineered for maximum material reuse efficiency and carbon footprint reduction."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Cpu, title: 'AI Material Matching', desc: 'Predictive neural networks matching material chemical profiles with buyer demand.' },
              { icon: Network, title: 'Neo4j Graph Graphing', desc: 'Multi-hop circular economy paths discovering secondary reuse possibilities.' },
              { icon: MapPin, title: 'Spatial Intelligence', desc: 'Google Maps API integrating real-time distance calculations and freight costs.' },
              { icon: BarChart3, title: 'Carbon Audit Reports', desc: 'Automated CO2 offset calculation and ISO 14001 compliant export reports.' },
            ].map((feat, idx) => (
              <Card key={idx} className="p-6 flex flex-col items-start">
                <div className="w-10 h-10 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center mb-4">
                  <feat.icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#0F172A] mb-2">{feat.title}</h3>
                <p className="text-xs text-[#6B7280] leading-relaxed">{feat.desc}</p>
              </Card>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
};
