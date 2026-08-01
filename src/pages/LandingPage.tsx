import React from 'react';
import { Hero } from '@/components/sections/Hero';
import { Container } from '@/layout/Container';
import { Section } from '@/layout/Section';
import { BackgroundPattern } from '@/layout/BackgroundPattern';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Activity, Layers, Repeat } from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="relative w-full">
      <BackgroundPattern />

      {/* 1. HERO SECTION */}
      <Hero />

      {/* 2. STATISTICS SECTION SKELETON */}
      <Section padding="sm" className="bg-white border-y border-[#E5E7EB]">
        <Container>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { label: 'Total Waste Diverted', placeholder: '--- MT' },
              { label: 'CO2 Emission Offset', placeholder: '--- Tons' },
              { label: 'Active Manufacturers', placeholder: '--- Companies' },
              { label: 'AI Match Accuracy', placeholder: '--.-%' },
            ].map((stat, idx) => (
              <div key={idx} className="p-4">
                <div className="text-2xl sm:text-3xl font-bold font-heading text-[#0F172A]">{stat.placeholder}</div>
                <div className="text-xs sm:text-sm font-medium text-[#6B7280] mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* 3. FEATURES SECTION SKELETON */}
      <Section padding="md">
        <Container>
          <SectionTitle
            badge="Features Skeleton"
            title="Core Platform Capabilities"
            subtitle="Placeholder section for upcoming feature components and intelligent match engines."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: 'Material Classification', icon: Layers, text: 'Feature card placeholder for AI waste material composition analysis.' },
              { title: 'Graph Symbiosis', icon: Repeat, text: 'Feature card placeholder for Neo4j multi-hop circular network matching.' },
              { title: 'Logistics Optimization', icon: Activity, text: 'Feature card placeholder for Google Maps radius & cost calculator.' },
            ].map((item, index) => (
              <Card key={index} className="flex flex-col items-start p-6">
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-[#2563EB] mb-4">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#0F172A] mb-2">{item.title}</h3>
                <p className="text-sm text-[#6B7280] leading-relaxed">{item.text}</p>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {/* 4. HOW IT WORKS SECTION SKELETON */}
      <Section padding="md" className="bg-slate-50/50">
        <Container>
          <SectionTitle
            badge="Process Workflow"
            title="How The Platform Works"
            subtitle="Step-by-step circular exchange workflow placeholder."
          />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {['1. List Industrial Waste', '2. AI & Graph Matching', '3. Negotiate Terms', '4. Complete Exchange'].map((step, idx) => (
              <Card key={idx} className="p-6 relative">
                <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Step 0{idx + 1}</span>
                <h4 className="text-lg font-bold text-[#0F172A] mt-2 mb-1">{step}</h4>
                <p className="text-xs text-[#6B7280]">Workflow stage skeleton component.</p>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {/* 5. TESTIMONIALS SECTION SKELETON */}
      <Section padding="md">
        <Container>
          <SectionTitle
            badge="Enterprise Trust"
            title="Industry Feedback"
            subtitle="Testimonials placeholder section."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((_, i) => (
              <Card key={i} className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-slate-200 animate-pulse" />
                  <div>
                    <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
                    <div className="h-3 w-20 bg-slate-100 rounded animate-pulse mt-1" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-slate-100 rounded w-full animate-pulse" />
                  <div className="h-3 bg-slate-100 rounded w-4/5 animate-pulse" />
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {/* 6. CALL TO ACTION SECTION SKELETON */}
      <Section padding="lg">
        <Container>
          <Card className="bg-[#0F172A] text-white p-10 md:p-16 rounded-3xl text-center flex flex-col items-center">
            <Badge variant="green" className="mb-4">
              Enterprise Ready
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
              Ready to Optimize Industrial Waste Streams?
            </h2>
            <p className="text-slate-300 max-w-xl text-base md:text-lg mb-8">
              Join leading manufacturers and circular recyclers on the AI-powered exchange platform.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button variant="accent-green" size="lg">
                Create Account
              </Button>
              <Button variant="outline" size="lg" className="bg-transparent text-white border-slate-700 hover:bg-slate-800">
                Contact Sales
              </Button>
            </div>
          </Card>
        </Container>
      </Section>
    </div>
  );
};
