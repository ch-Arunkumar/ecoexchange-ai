-- ==============================================================================
-- FIX SUPABASE CRITICAL SECURITY ADVISOR WARNING: "RLS Disabled in Public"
-- ==============================================================================
-- Run this script in your Supabase Dashboard:
-- 1. Open Supabase Dashboard (https://supabase.com/dashboard)
-- 2. Select your project: "aipowered_manufact" (ivlwlrubttrrtqxipgtz)
-- 3. Click "SQL Editor" in the left sidebar
-- 4. Paste and click "Run"
-- ==============================================================================

-- 1. DYNAMIC SCRIPT: Enables Row Level Security (RLS) on ALL tables in public schema
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = 'public'
    ) LOOP
        EXECUTE 'ALTER TABLE public.' || quote_ident(r.tablename) || ' ENABLE ROW LEVEL SECURITY;';
    END LOOP;
END $$;

-- 2. EXPLICIT SAFETY CALLS (in case dynamic loop skips any)
ALTER TABLE IF EXISTS public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.material_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.buyer_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.carbon_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.esg_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.password_reset_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.disputes ENABLE ROW LEVEL SECURITY;

-- Note:
-- Once RLS is enabled, unauthorized requests via the public anon key will be blocked.
-- Your Node.js backend MUST use the Supabase "service_role" key (from Project Settings -> API)
-- because service_role automatically bypasses RLS and allows your backend to operate normally.
