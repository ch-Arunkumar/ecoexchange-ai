import React from 'react';
import { Link } from 'react-router-dom';
import { Container } from '@/layout/Container';
import { Button } from '@/components/ui/Button';
import { Home } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

export const NotFoundPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>404 Page Not Found | AI Industrial Waste Exchange</title>
      </Helmet>
      <div className="min-h-[70vh] flex items-center justify-center">
        <Container size="sm" className="text-center py-16">
          <span className="text-6xl font-extrabold font-heading text-[#2563EB] dark:text-blue-400">404</span>
          <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white mt-4 mb-2">Page Not Found</h1>
          <p className="text-[#6B7280] dark:text-slate-400 text-sm max-w-md mx-auto mb-8">
            The requested route does not exist or has been relocated within the EcoExchange workspace.
          </p>
          <Link to="/">
            <Button variant="primary" size="md" leftIcon={<Home className="w-4 h-4" />}>
              Return to Home
            </Button>
          </Link>
        </Container>
      </div>
    </>
  );
};
