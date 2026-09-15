import React from 'react';
import { Container } from '@/layout/Container';
import { Section } from '@/layout/Section';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { Card } from '@/components/ui/Card';
import { Helmet } from 'react-helmet-async';

export const AboutPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>About Us | AI Industrial Waste Exchange</title>
      </Helmet>
      <Section padding="sm">
        <Container>
          <SectionTitle
            badge="About Platform"
            title="Pioneering Circular Industrial Symbiosis"
            subtitle="Architected to eliminate landfill deposition through intelligent graph recommendations."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="p-8">
              <h3 className="text-xl font-bold text-[#0F172A] dark:text-white mb-3">Our Mission</h3>
              <p className="text-[#6B7280] dark:text-slate-400 leading-relaxed text-sm">
                To empower manufacturing ecosystems to list, evaluate, and sell byproduct materials seamlessly, creating zero-waste supply chains across global industries.
              </p>
            </Card>
            <Card className="p-8">
              <h3 className="text-xl font-bold text-[#0F172A] dark:text-white mb-3">Core Technology</h3>
              <p className="text-[#6B7280] dark:text-slate-400 leading-relaxed text-sm">
                Combining PostgreSQL transactional integrity, Neo4j graph relational mapping, TensorFlow classification models, and Google Maps location routing.
              </p>
            </Card>
          </div>
        </Container>
      </Section>
    </>
  );
};
