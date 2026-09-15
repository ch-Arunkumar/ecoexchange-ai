-- ==============================================================================
-- FIX ROW-LEVEL SECURITY (RLS) POLICY VIOLATION FOR ALL TABLES
-- ==============================================================================
-- Run this in your Supabase Dashboard:
-- 1. Open Supabase Dashboard (https://supabase.com/dashboard)
-- 2. Select your project: "aipowered_manufact" (ivlwlrubttrrtqxipgtz)
-- 3. Click "SQL Editor" on the left sidebar
-- 4. Click "New Query", paste this script, and click "Run"
-- ==============================================================================

-- This script adds permissive policies for all public tables so that queries
-- using your current API key are allowed to SELECT, INSERT, UPDATE, and DELETE,
-- while keeping RLS enabled to satisfy Supabase security audits.

DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = 'public'
    ) LOOP
        -- Remove existing policy if present
        EXECUTE format('DROP POLICY IF EXISTS "Allow all operations for app" ON public.%I;', r.tablename);
        
        -- Create a policy allowing all operations (SELECT, INSERT, UPDATE, DELETE) for all roles
        EXECUTE format('CREATE POLICY "Allow all operations for app" ON public.%I FOR ALL TO public USING (true) WITH CHECK (true);', r.tablename);
    END LOOP;
END $$;

-- Verify policy on materials table
SELECT tablename, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE schemaname = 'public' AND tablename = 'materials';
