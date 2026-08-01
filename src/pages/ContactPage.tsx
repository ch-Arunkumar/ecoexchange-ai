import React from 'react';
import { Container } from '@/layout/Container';
import { Section } from '@/layout/Section';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Send, Mail, MapPin, Phone } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

export const ContactPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Contact Us | AI Industrial Waste Exchange</title>
      </Helmet>
      <Section padding="lg">
        <Container>
          <SectionTitle
            badge="Get In Touch"
            title="Enterprise Inquiries & Support"
            subtitle="Connect with our industrial waste architecture specialists."
          />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 p-8">
              <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Input label="Full Name" placeholder="e.g. Sarah Jenkins" />
                  <Input label="Work Email" type="email" placeholder="sarah@company.com" />
                </div>
                <Input label="Company Name" placeholder="Industrial Manufacturing Inc." />
                <Textarea label="Message" placeholder="How can we assist your enterprise material exchange?" />
                <Button variant="primary" size="lg" className="self-start" rightIcon={<Send className="w-4 h-4" />}>
                  Submit Inquiry
                </Button>
              </form>
            </Card>

            <div className="flex flex-col gap-6">
              <Card className="p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-[#6B7280] uppercase">Email Us</span>
                    <p className="text-sm font-bold text-[#0F172A]">support@ecoexchange.ai</p>
                  </div>
                </div>
              </Card>
              <Card className="p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-[#6B7280] uppercase">Global HQ</span>
                    <p className="text-sm font-bold text-[#0F172A]">San Francisco, CA & Frankfurt, DE</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
};
