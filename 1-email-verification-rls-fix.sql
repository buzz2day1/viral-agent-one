-- =========================================
-- 1. EMAIL VERIFICATION RLS FIX
-- =========================================
-- Fix for login email verification check
-- Run this after main schema is deployed

-- =========================================
-- EMAIL VERIFICATION RLS POLICIES (FIXED)
-- =========================================

-- Remove restrictive policy and add public check policy
DROP POLICY IF EXISTS "Users can view own email verification" ON public.email_verifications;

-- Allow anyone to check email verification status (needed for login)
DROP POLICY IF EXISTS "Allow checking email verification for login" ON public.email_verifications;
CREATE POLICY "Allow checking email verification for login" ON public.email_verifications
  FOR SELECT USING (true); -- Allow anyone to check verification status

-- Keep other policies for security (with IF NOT EXISTS)
DROP POLICY IF EXISTS "Users can insert own email verification" ON public.email_verifications;
CREATE POLICY "Users can insert own email verification" ON public.email_verifications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own email verification" ON public.email_verifications;
CREATE POLICY "Users can update own email verification" ON public.email_verifications
  FOR UPDATE USING (auth.uid() = user_id);

-- =========================================
-- END OF FIX
-- =========================================

-- This allows the login process to check if email is verified
-- without requiring authentication first (chicken-egg problem)
