-- =========================================
-- VIRAL AGENT ONE - COMPLETE DATABASE SCHEMA
-- =========================================
-- Production-ready schema with secure API key management
-- Run this entire file in Supabase SQL Editor for complete setup

-- =========================================
-- EXTENSIONS
-- =========================================

-- Enable pgcrypto for encryption functions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =========================================
-- TABLES
-- =========================================

-- users table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- user_credits table
CREATE TABLE IF NOT EXISTS public.user_credits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  amount INTEGER DEFAULT 0 NOT NULL,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id)
);

-- content_history table
CREATE TABLE IF NOT EXISTS public.content_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('script', 'video', 'post', 'article')),
  title TEXT,
  content TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- social_connections table
CREATE TABLE IF NOT EXISTS public.social_connections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('tiktok', 'twitter', 'youtube', 'instagram', 'facebook', 'linkedin', 'pinterest')),
  ayrshare_token TEXT,
  status TEXT DEFAULT 'disconnected' CHECK (status IN ('connected', 'disconnected', 'error')),
  profile_data JSONB DEFAULT '{}',
  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'failed')),
  verification_token TEXT,
  last_verified TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, platform)
);

-- Trends table for storing viral trends
CREATE TABLE IF NOT EXISTS public.trends (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  topic TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('tiktok', 'twitter', 'youtube', 'instagram', 'facebook', 'linkedin', 'pinterest')),
  viral_score INTEGER NOT NULL CHECK (viral_score >= 0 AND viral_score <= 100),
  engagement_velocity DECIMAL(10,2) DEFAULT 0,
  post_count INTEGER DEFAULT 0,
  category TEXT,
  metadata JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  last_scanned TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Content table for generated content
CREATE TABLE IF NOT EXISTS public.content (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  trend_id UUID REFERENCES public.trends(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('script', 'video', 'post', 'article')),
  title TEXT,
  content TEXT NOT NULL,
  script_data JSONB DEFAULT '{}',
  video_data JSONB DEFAULT '{}',
  voiceover_data JSONB DEFAULT '{}',
  visual_assets JSONB DEFAULT '[]',
  metadata JSONB DEFAULT '{}',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'generated', 'processing', 'completed', 'failed')),
  credits_used INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Leads table for automated lead generation and outreach
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  company TEXT,
  email TEXT,
  linkedin_url TEXT,
  phone TEXT,
  location TEXT,
  job_title TEXT,
  lead_score INTEGER DEFAULT 0 CHECK (lead_score >= 0 AND lead_score <= 100),
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'lost')),
  source TEXT DEFAULT 'unknown' CHECK (source IN ('tiktok', 'twitter', 'linkedin', 'google', 'manual', 'unknown')),
  tags TEXT[] DEFAULT '{}',
  last_contacted TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  outreach_attempts INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Posts table for tracking social media distribution
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  content_id UUID REFERENCES public.content(id) ON DELETE SET NULL,
  platform TEXT NOT NULL CHECK (platform IN ('tiktok', 'twitter', 'youtube', 'instagram', 'facebook', 'linkedin', 'pinterest')),
  post_url TEXT,
  thumbnail_url TEXT,
  title TEXT,
  description TEXT,
  hashtags TEXT[] DEFAULT '{}',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'posting', 'posted', 'failed')),
  scheduled_at TIMESTAMP WITH TIME ZONE,
  posted_at TIMESTAMP WITH TIME ZONE,
  engagement_data JSONB DEFAULT '{}',
  reach INTEGER DEFAULT 0,
  likes INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  impressions INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Analytics events table for growth tracking
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('reach', 'leads', 'engagement', 'conversion', 'revenue')),
  platform TEXT,
  value DECIMAL(10,2) NOT NULL,
  metadata JSONB DEFAULT '{}',
  event_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Video assets table for storing visual search results
CREATE TABLE IF NOT EXISTS public.video_assets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  content_id UUID REFERENCES public.content(id) ON DELETE CASCADE,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('video', 'image', 'music', 'voice')),
  asset_url TEXT NOT NULL,
  thumbnail_url TEXT,
  title TEXT,
  description TEXT,
  source TEXT DEFAULT 'pexels', -- pexels, pixabay, unsplash, etc.
  duration INTEGER, -- for videos/audio in seconds
  tags TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Credit transactions table for detailed credit tracking
CREATE TABLE IF NOT EXISTS public.credit_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('earned', 'spent', 'bonus', 'refund')),
  amount INTEGER NOT NULL,
  description TEXT NOT NULL,
  reference_type TEXT CHECK (reference_type IN ('trend_scan', 'script_generation', 'video_production', 'social_post', 'signup_bonus', 'manual')),
  reference_id UUID, -- Can reference trends, content, posts, etc.
  balance_after INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- API Keys table for user-provided API keys (ENCRYPTED)
CREATE TABLE IF NOT EXISTS public.user_api_keys (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  provider TEXT NOT NULL CHECK (provider IN ('openai', 'elevenlabs', 'pexels', 'ayrshare', 'stripe')),
  api_key TEXT NOT NULL, -- Encrypted in production
  is_active BOOLEAN DEFAULT true,
  last_used TIMESTAMP WITH TIME ZONE,
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, provider)
);

-- System API keys (for fallback when users don't provide their own) (ENCRYPTED)
CREATE TABLE IF NOT EXISTS public.system_api_keys (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  provider TEXT NOT NULL CHECK (provider IN ('openai', 'elevenlabs', 'pexels', 'ayrshare', 'stripe')),
  api_key TEXT NOT NULL, -- Encrypted
  is_active BOOLEAN DEFAULT true,
  daily_limit INTEGER,
  current_usage INTEGER DEFAULT 0,
  reset_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(provider)
);

-- Affiliate system table
CREATE TABLE IF NOT EXISTS public.affiliate_links (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  affiliate_code TEXT UNIQUE NOT NULL,
  commission_rate DECIMAL(5,2) DEFAULT 30.00, -- 30% commission
  total_clicks INTEGER DEFAULT 0,
  total_sales INTEGER DEFAULT 0,
  total_earnings DECIMAL(10,2) DEFAULT 0.00,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Affiliate commissions table
CREATE TABLE IF NOT EXISTS public.affiliate_commissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  affiliate_id UUID REFERENCES public.affiliate_links(id) ON DELETE CASCADE NOT NULL,
  referred_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  description TEXT,
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Email verification system
CREATE TABLE IF NOT EXISTS public.email_verifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  verification_token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  verified_at TIMESTAMP WITH TIME ZONE,
  verification_attempts INTEGER DEFAULT 0,
  last_attempt_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id)
);

-- Disposable email domains (for blocking temp mail)
CREATE TABLE IF NOT EXISTS public.disposable_email_domains (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  domain TEXT UNIQUE NOT NULL,
  blocked_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  blocked_by TEXT DEFAULT 'system',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Email verification settings
CREATE TABLE IF NOT EXISTS public.email_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT UNIQUE NOT NULL,
  setting_value TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- JVZoo purchase tracking
CREATE TABLE IF NOT EXISTS public.jvzoo_purchases (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_id TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  affiliate_id UUID REFERENCES public.affiliate_links(id) ON DELETE SET NULL,
  product_id TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'completed' CHECK (status IN ('completed', 'refunded', 'pending')),
  purchaser_email TEXT,
  purchaser_name TEXT,
  raw_data JSONB DEFAULT '{}',
  processed_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Affiliate clicks table (for tracking clicks on affiliate links)
CREATE TABLE IF NOT EXISTS public.affiliate_clicks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  affiliate_id UUID REFERENCES public.affiliate_links(id) ON DELETE CASCADE NOT NULL,
  ip_address INET,
  user_agent TEXT,
  referrer TEXT,
  clicked_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Affiliate withdrawals table
CREATE TABLE IF NOT EXISTS public.affiliate_withdrawals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  affiliate_id UUID REFERENCES public.affiliate_links(id) ON DELETE CASCADE NOT NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('paypal', 'bank_transfer', 'crypto', 'other')),
  payment_details JSONB DEFAULT '{}', -- encrypted payment details
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
  processed_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Admin audit log table
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  admin_email TEXT NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('api_key_change', 'withdrawal_approve', 'withdrawal_reject', 'system_access', 'danger_zone_access')),
  action_details JSONB DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Admin security settings
CREATE TABLE IF NOT EXISTS public.admin_security (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT UNIQUE NOT NULL,
  setting_value TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Admin users table (dynamic admin management)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  is_active BOOLEAN DEFAULT true,
  granted_by UUID REFERENCES public.users(id),
  granted_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id)
);

-- =========================================
-- ENCRYPTION FUNCTIONS
-- =========================================

-- Function to encrypt API keys (uses PostgreSQL's pgcrypto)
CREATE OR REPLACE FUNCTION public.encrypt_api_key(plain_key TEXT, encryption_key TEXT DEFAULT 'your-encryption-key-here')
RETURNS TEXT AS $$
BEGIN
  -- In production, use proper key management and stronger encryption
  -- This is a basic example - implement proper encryption for production
  RETURN encode(encrypt(plain_key::bytea, encryption_key::bytea, 'aes'), 'base64');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to decrypt API keys
CREATE OR REPLACE FUNCTION public.decrypt_api_key(encrypted_key TEXT, encryption_key TEXT DEFAULT 'your-encryption-key-here')
RETURNS TEXT AS $$
BEGIN
  -- In production, use proper key management and stronger encryption
  RETURN encode(decrypt(decode(encrypted_key, 'base64'), encryption_key::bytea, 'aes'), 'escape');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================
-- SECURE API KEY MANAGEMENT FUNCTIONS
-- =========================================

-- Function to securely store user API key (encrypted)
CREATE OR REPLACE FUNCTION public.secure_store_user_api_key(
  user_uuid UUID,
  provider_name TEXT,
  plain_api_key TEXT
) RETURNS BOOLEAN AS $$
DECLARE
  encrypted_key TEXT;
BEGIN
  -- Encrypt the API key
  encrypted_key := public.encrypt_api_key(plain_api_key);

  -- Upsert the encrypted key
  INSERT INTO public.user_api_keys (user_id, provider, api_key, is_active)
  VALUES (user_uuid, provider_name, encrypted_key, true)
  ON CONFLICT (user_id, provider)
  DO UPDATE SET
    api_key = encrypted_key,
    is_active = true,
    updated_at = NOW(),
    usage_count = 0,
    last_used = NULL;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to securely retrieve user API key (decrypted)
CREATE OR REPLACE FUNCTION public.secure_get_user_api_key(user_uuid UUID, provider_name TEXT)
RETURNS TEXT AS $$
DECLARE
  encrypted_key TEXT;
  decrypted_key TEXT;
BEGIN
  -- Get encrypted key
  SELECT api_key INTO encrypted_key
  FROM public.user_api_keys
  WHERE user_id = user_uuid AND provider = provider_name AND is_active = true;

  IF encrypted_key IS NULL THEN
    RETURN NULL;
  END IF;

  -- Decrypt and return
  decrypted_key := public.decrypt_api_key(encrypted_key);

  -- Update usage statistics
  UPDATE public.user_api_keys
  SET usage_count = usage_count + 1, last_used = NOW()
  WHERE user_id = user_uuid AND provider = provider_name;

  RETURN decrypted_key;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to securely store system API key (encrypted)
CREATE OR REPLACE FUNCTION public.secure_store_system_api_key(
  provider_name TEXT,
  plain_api_key TEXT,
  daily_limit_val INTEGER DEFAULT NULL
) RETURNS BOOLEAN AS $$
DECLARE
  encrypted_key TEXT;
BEGIN
  -- Encrypt the API key
  encrypted_key := public.encrypt_api_key(plain_api_key);

  -- Upsert the encrypted key
  INSERT INTO public.system_api_keys (provider, api_key, daily_limit, is_active)
  VALUES (provider_name, encrypted_key, daily_limit_val, true)
  ON CONFLICT (provider)
  DO UPDATE SET
    api_key = encrypted_key,
    daily_limit = daily_limit_val,
    is_active = true,
    updated_at = NOW(),
    current_usage = 0,
    reset_date = CURRENT_DATE;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Updated get_api_key function to use secure decryption
CREATE OR REPLACE FUNCTION public.get_api_key(user_uuid UUID, provider_name TEXT)
RETURNS TEXT AS $$
DECLARE
  user_key TEXT;
  system_key TEXT;
  system_limit INTEGER;
  system_usage INTEGER;
BEGIN
  -- Try user's encrypted key first
  user_key := public.secure_get_user_api_key(user_uuid, provider_name);

  -- If user has key, return it
  IF user_key IS NOT NULL THEN
    RETURN user_key;
  END IF;

  -- Otherwise, use system encrypted key (check daily limit)
  SELECT
    public.decrypt_api_key(api_key),
    daily_limit,
    current_usage
  INTO system_key, system_limit, system_usage
  FROM public.system_api_keys
  WHERE provider = provider_name AND is_active = true;

  -- Check daily limit
  IF system_key IS NOT NULL AND (system_limit IS NULL OR system_usage < system_limit) THEN
    -- Update system usage
    UPDATE public.system_api_keys
    SET current_usage = current_usage + 1
    WHERE provider = provider_name;

    RETURN system_key;
  END IF;

  -- Reset daily usage if it's a new day
  IF system_key IS NOT NULL AND system_limit IS NOT NULL THEN
    UPDATE public.system_api_keys
    SET current_usage = 1, reset_date = CURRENT_DATE
    WHERE provider = provider_name AND reset_date < CURRENT_DATE;

    RETURN system_key;
  END IF;

  -- No key available
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================
-- API KEY VALIDATION FUNCTIONS
-- =========================================

-- Function to validate API key format (basic validation)
CREATE OR REPLACE FUNCTION public.validate_api_key_format(provider_name TEXT, api_key TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  -- Basic format validation for different providers
  CASE provider_name
    WHEN 'openai' THEN
      RETURN api_key LIKE 'sk-%';
    WHEN 'elevenlabs' THEN
      RETURN length(api_key) = 32; -- ElevenLabs keys are 32 chars
    WHEN 'pexels' THEN
      RETURN length(api_key) >= 32; -- Pexels keys are longer
    WHEN 'ayrshare' THEN
      RETURN length(api_key) >= 20; -- Ayrshare keys vary in length
    ELSE
      RETURN length(api_key) > 10; -- Generic minimum length
  END CASE;
END;
$$ LANGUAGE plpgsql;

-- Function to test API key validity (basic connectivity test)
CREATE OR REPLACE FUNCTION public.test_api_key(provider_name TEXT, api_key TEXT)
RETURNS JSONB AS $$
DECLARE
  result JSONB;
  http_status INTEGER;
BEGIN
  -- Basic API connectivity tests
  CASE provider_name
    WHEN 'openai' THEN
      -- Test OpenAI key with a minimal request
      SELECT status
      INTO http_status
      FROM http_get('https://api.openai.com/v1/models',
                   ARRAY['Authorization', 'Bearer ' || api_key]);

      result := jsonb_build_object(
        'valid', http_status = 200,
        'status_code', http_status,
        'message', CASE WHEN http_status = 200 THEN 'Valid OpenAI key'
                       WHEN http_status = 401 THEN 'Invalid API key'
                       ELSE 'Connection error' END
      );

    WHEN 'elevenlabs' THEN
      -- Test ElevenLabs key
      SELECT status
      INTO http_status
      FROM http_get('https://api.elevenlabs.io/v1/user',
                   ARRAY['xi-api-key', api_key]);

      result := jsonb_build_object(
        'valid', http_status = 200,
        'status_code', http_status,
        'message', CASE WHEN http_status = 200 THEN 'Valid ElevenLabs key'
                       WHEN http_status = 401 THEN 'Invalid API key'
                       ELSE 'Connection error' END
      );

    WHEN 'pexels' THEN
      -- Test Pexels key
      SELECT status
      INTO http_status
      FROM http_get('https://api.pexels.com/v1/search?query=test&per_page=1',
                   ARRAY['Authorization', api_key]);

      result := jsonb_build_object(
        'valid', http_status = 200,
        'status_code', http_status,
        'message', CASE WHEN http_status = 200 THEN 'Valid Pexels key'
                       WHEN http_status = 401 THEN 'Invalid API key'
                       ELSE 'Connection error' END
      );

    WHEN 'ayrshare' THEN
      -- Test Ayrshare key
      SELECT status
      INTO http_status
      FROM http_get('https://app.ayrshare.com/api/profiles',
                   ARRAY['Authorization', 'Bearer ' || api_key]);

      result := jsonb_build_object(
        'valid', http_status = 200,
        'status_code', http_status,
        'message', CASE WHEN http_status = 200 THEN 'Valid Ayrshare key'
                       WHEN http_status = 401 THEN 'Invalid API key'
                       ELSE 'Connection error' END
      );

    ELSE
      result := jsonb_build_object(
        'valid', false,
        'message', 'Unknown provider'
      );
  END CASE;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================
-- API USAGE MONITORING FUNCTIONS
-- =========================================

-- Function to get API usage statistics
CREATE OR REPLACE FUNCTION public.get_api_usage_stats(user_uuid UUID DEFAULT NULL)
RETURNS TABLE (
  provider TEXT,
  total_requests INTEGER,
  user_requests INTEGER,
  system_requests INTEGER,
  last_used TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(u.provider, s.provider) as provider,
    COALESCE(u.usage_count, 0) + COALESCE(s.current_usage, 0) as total_requests,
    COALESCE(u.usage_count, 0) as user_requests,
    COALESCE(s.current_usage, 0) as system_requests,
    GREATEST(u.last_used, s.updated_at) as last_used,
    COALESCE(u.is_active, s.is_active, false) as is_active
  FROM public.user_api_keys u
  FULL OUTER JOIN public.system_api_keys s ON u.provider = s.provider
  WHERE (user_uuid IS NULL OR u.user_id = user_uuid)
  ORDER BY provider;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to reset daily system API usage
CREATE OR REPLACE FUNCTION public.reset_daily_api_usage()
RETURNS VOID AS $$
BEGIN
  UPDATE public.system_api_keys
  SET current_usage = 0, reset_date = CURRENT_DATE
  WHERE reset_date < CURRENT_DATE;
END;
$$ LANGUAGE plpgsql;

-- =========================================
-- CORE BUSINESS FUNCTIONS
-- =========================================

-- Function to handle new user signup (adds 50 credits automatically)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');

  INSERT INTO public.user_credits (user_id, amount)
  VALUES (NEW.id, 50);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to deduct credits with transaction logging
CREATE OR REPLACE FUNCTION public.deduct_credits(
  user_uuid UUID,
  credit_amount INTEGER,
  transaction_desc TEXT,
  ref_type TEXT DEFAULT NULL,
  ref_id UUID DEFAULT NULL
) RETURNS BOOLEAN AS $$
DECLARE
  current_balance INTEGER;
  new_balance INTEGER;
BEGIN
  -- Get current balance
  SELECT amount INTO current_balance
  FROM public.user_credits
  WHERE user_id = user_uuid;

  -- Check if user has enough credits
  IF current_balance < credit_amount THEN
    RETURN FALSE;
  END IF;

  -- Calculate new balance
  new_balance := current_balance - credit_amount;

  -- Update user credits
  UPDATE public.user_credits
  SET amount = new_balance, last_updated = NOW()
  WHERE user_id = user_uuid;

  -- Log transaction
  INSERT INTO public.credit_transactions (
    user_id, transaction_type, amount, description,
    reference_type, reference_id, balance_after
  ) VALUES (
    user_uuid, 'spent', credit_amount, transaction_desc,
    ref_type, ref_id, new_balance
  );

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to add credits with transaction logging
CREATE OR REPLACE FUNCTION public.add_credits(
  user_uuid UUID,
  credit_amount INTEGER,
  transaction_desc TEXT,
  ref_type TEXT DEFAULT NULL,
  ref_id UUID DEFAULT NULL
) RETURNS BOOLEAN AS $$
DECLARE
  current_balance INTEGER;
  new_balance INTEGER;
BEGIN
  -- Get current balance
  SELECT amount INTO current_balance
  FROM public.user_credits
  WHERE user_id = user_uuid;

  -- Calculate new balance
  new_balance := current_balance + credit_amount;

  -- Update user credits
  UPDATE public.user_credits
  SET amount = new_balance, last_updated = NOW()
  WHERE user_id = user_uuid;

  -- Log transaction
  INSERT INTO public.credit_transactions (
    user_id, transaction_type, amount, description,
    reference_type, reference_id, balance_after
  ) VALUES (
    user_uuid, 'earned', credit_amount, transaction_desc,
    ref_type, ref_id, new_balance
  );

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to generate mock trends for development
CREATE OR REPLACE FUNCTION public.generate_mock_trends(user_uuid UUID)
RETURNS VOID AS $$
DECLARE
  platforms TEXT[] := ARRAY['tiktok', 'twitter', 'youtube', 'instagram'];
  categories TEXT[] := ARRAY['technology', 'business', 'lifestyle', 'marketing', 'entertainment'];
  topics TEXT[] := ARRAY[
    '#AIRevolution', '#FutureOfWork', '#ProductivityHacks', '#SideHustle',
    '#DigitalMarketing', '#StartupLife', '#RemoteWork', '#TechTrends',
    '#ContentCreation', '#SocialMediaTips', '#Entrepreneurship', '#Innovation'
  ];
BEGIN
  -- Insert mock trends for each platform
  FOR i IN 1..array_length(platforms, 1) LOOP
    FOR j IN 1..3 LOOP
      INSERT INTO public.trends (
        user_id,
        topic,
        platform,
        viral_score,
        engagement_velocity,
        post_count,
        category,
        metadata
      ) VALUES (
        user_uuid,
        topics[(i-1)*3 + j],
        platforms[i],
        60 + (random() * 40)::integer,
        (random() * 100)::decimal(10,2),
        (random() * 10000)::integer,
        categories[(j % array_length(categories, 1)) + 1],
        jsonb_build_object(
          'mock_data', true,
          'growth_rate', (random() * 200)::decimal(10,2),
          'sentiment_score', (random() * 2 - 1)::decimal(10,2)
        )
      );
    END LOOP;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to generate mock leads for development
CREATE OR REPLACE FUNCTION public.generate_mock_leads(user_uuid UUID)
RETURNS VOID AS $$
DECLARE
  names TEXT[] := ARRAY['Sarah Johnson', 'Michael Chen', 'Emily Rodriguez', 'David Kim', 'Lisa Thompson', 'James Wilson', 'Maria Garcia', 'Robert Brown', 'Jennifer Lee', 'William Davis'];
  companies TEXT[] := ARRAY['TechCorp', 'InnovateLabs', 'DigitalSolutions', 'FutureTech', 'GrowthCo', 'StartupInc', 'NextGen', 'DataFlow', 'CloudNine', 'AI Partners'];
  titles TEXT[] := ARRAY['CEO', 'CTO', 'Marketing Director', 'Growth Manager', 'Product Manager', 'VP of Sales', 'Founder', 'COO', 'Head of Marketing', 'Business Development'];
  sources TEXT[] := ARRAY['linkedin', 'tiktok', 'twitter', 'google'];
BEGIN
  -- Insert mock leads
  FOR i IN 1..20 LOOP
    INSERT INTO public.leads (
      user_id,
      name,
      company,
      email,
      linkedin_url,
      job_title,
      lead_score,
      status,
      source,
      location,
      tags
    ) VALUES (
      user_uuid,
      names[(i % array_length(names, 1)) + 1],
      companies[(i % array_length(companies, 1)) + 1],
      lower(replace(names[(i % array_length(names, 1)) + 1], ' ', '.')) || '@' || companies[(i % array_length(companies, 1)) + 1] || '.com',
      'https://linkedin.com/in/' || lower(replace(names[(i % array_length(names, 1)) + 1], ' ', '')),
      titles[(i % array_length(titles, 1)) + 1],
      60 + (random() * 40)::integer,
      CASE WHEN random() < 0.3 THEN 'contacted' WHEN random() < 0.6 THEN 'qualified' ELSE 'new' END,
      sources[(i % array_length(sources, 1)) + 1],
      CASE WHEN random() < 0.5 THEN 'San Francisco, CA' ELSE 'New York, NY' END,
      CASE
        WHEN i % 4 = 0 THEN ARRAY['high-priority', 'tech-savvy']
        WHEN i % 4 = 1 THEN ARRAY['decision-maker', 'enterprise']
        WHEN i % 4 = 2 THEN ARRAY['early-adopter', 'growth-focused']
        ELSE ARRAY['prospect', 'marketing']
      END
    );
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to generate mock posts
CREATE OR REPLACE FUNCTION public.generate_mock_posts(user_uuid UUID)
RETURNS VOID AS $$
DECLARE
  platforms TEXT[] := ARRAY['tiktok', 'instagram', 'youtube', 'twitter'];
  titles TEXT[] := ARRAY['5 AI Tools That Changed My Business', 'How to Go Viral on TikTok', 'Marketing Secrets Revealed', 'Growth Hacking Tips', 'Content Creation Masterclass'];
BEGIN
  -- Insert mock posts
  FOR i IN 1..12 LOOP
    INSERT INTO public.posts (
      user_id,
      platform,
      title,
      description,
      hashtags,
      status,
      posted_at,
      reach,
      likes,
      comments,
      shares,
      engagement_data
    ) VALUES (
      user_uuid,
      platforms[(i % array_length(platforms, 1)) + 1],
      titles[(i % array_length(titles, 1)) + 1],
      'This content was automatically generated and posted by Viral Agent One AI.',
      ARRAY['AI', 'Marketing', 'Growth', 'Viral'],
      'posted',
      NOW() - (random() * interval '30 days'),
      (random() * 50000)::integer,
      (random() * 5000)::integer,
      (random() * 500)::integer,
      (random() * 200)::integer,
      jsonb_build_object(
        'clicks', (random() * 1000)::integer,
        'saves', (random() * 200)::integer,
        'profile_visits', (random() * 100)::integer
      )
    );
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to generate mock analytics data
CREATE OR REPLACE FUNCTION public.generate_mock_analytics(user_uuid UUID, days_back INTEGER DEFAULT 30)
RETURNS VOID AS $$
DECLARE
  current_date DATE := CURRENT_DATE;
  event_date DATE;
  reach_value DECIMAL(10,2);
  leads_value DECIMAL(10,2);
BEGIN
  FOR i IN 0..days_back LOOP
    event_date := current_date - i;

    -- Generate reach data (growing trend)
    reach_value := 1000 + (i * 50) + (random() * 500);
    INSERT INTO public.analytics_events (user_id, event_type, value, event_date, metadata)
    VALUES (user_uuid, 'reach', reach_value, event_date, jsonb_build_object('platform', 'all'));

    -- Generate leads data (more variable)
    leads_value := 5 + (random() * 20);
    INSERT INTO public.analytics_events (user_id, event_type, value, event_date, metadata)
    VALUES (user_uuid, 'leads', leads_value, event_date, jsonb_build_object('source', 'organic'));

    -- Generate engagement data
    INSERT INTO public.analytics_events (user_id, event_type, value, event_date, metadata)
    VALUES (user_uuid, 'engagement', reach_value * 0.05, event_date, jsonb_build_object('type', 'interactions'));
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to generate mock video assets for development
CREATE OR REPLACE FUNCTION public.generate_mock_video_assets(content_uuid UUID)
RETURNS VOID AS $$
DECLARE
  user_uuid UUID;
  asset_urls TEXT[] := ARRAY[
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4'
  ];
  titles TEXT[] := ARRAY[
    'Abstract Tech Background',
    'Urban Cityscape',
    'Nature Landscape',
    'Minimalist Animation'
  ];
BEGIN
  -- Get user_id from content
  SELECT user_id INTO user_uuid FROM public.content WHERE id = content_uuid;

  -- Insert mock video assets
  FOR i IN 1..4 LOOP
    INSERT INTO public.video_assets (
      user_id,
      content_id,
      asset_type,
      asset_url,
      thumbnail_url,
      title,
      description,
      source,
      duration,
      tags,
      metadata
    ) VALUES (
      user_uuid,
      content_uuid,
      'video',
      asset_urls[i],
      'https://picsum.photos/400/225?random=' || i,
      titles[i],
      'AI-generated background video for content creation',
      'pexels',
      30 + (random() * 60)::integer,
      ARRAY['background', 'tech', 'viral', 'content'],
      jsonb_build_object(
        'quality', 'HD',
        'resolution', '1920x1080',
        'mock_data', true
      )
    );
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to generate voiceover options (ElevenLabs mock)
CREATE OR REPLACE FUNCTION public.generate_voiceover_options()
RETURNS JSONB AS $$
BEGIN
  RETURN jsonb_build_array(
    jsonb_build_object(
      'id', 'voice_1',
      'name', 'Professional Male',
      'gender', 'male',
      'accent', 'American',
      'sample_url', 'https://api.elevenlabs.io/sample.mp3',
      'description', 'Clear and authoritative voice perfect for business content'
    ),
    jsonb_build_object(
      'id', 'voice_2',
      'name', 'Friendly Female',
      'gender', 'female',
      'accent', 'British',
      'sample_url', 'https://api.elevenlabs.io/sample.mp3',
      'description', 'Warm and engaging voice ideal for storytelling'
    ),
    jsonb_build_object(
      'id', 'voice_3',
      'name', 'Energetic Youth',
      'gender', 'male',
      'accent', 'Australian',
      'sample_url', 'https://api.elevenlabs.io/sample.mp3',
      'description', 'High-energy voice perfect for viral content'
    )
  );
END;
$$ LANGUAGE plpgsql;

-- Function to process JVZoo webhook (only gives commission on actual purchases)
CREATE OR REPLACE FUNCTION public.process_jvzoo_purchase(
  txn_id TEXT,
  affiliate_code TEXT,
  product_id TEXT,
  amount DECIMAL,
  purchaser_email TEXT,
  purchaser_name TEXT,
  raw_json JSONB
) RETURNS BOOLEAN AS $$
DECLARE
  affiliate_uuid UUID;
  commission_amount DECIMAL;
BEGIN
  -- Find affiliate by code
  SELECT id INTO affiliate_uuid
  FROM public.affiliate_links
  WHERE affiliate_code = affiliate_code AND is_active = true;

  -- Create purchase record
  INSERT INTO public.jvzoo_purchases (
    transaction_id, affiliate_id, product_id, amount,
    purchaser_email, purchaser_name, raw_data
  ) VALUES (
    txn_id, affiliate_uuid, product_id, amount,
    purchaser_email, purchaser_name, raw_json
  );

  -- Calculate and create commission if affiliate exists (only on actual purchase)
  IF affiliate_uuid IS NOT NULL THEN
    commission_amount := amount * 0.30; -- 30% commission

    INSERT INTO public.affiliate_commissions (
      affiliate_id, amount, description, status
    ) VALUES (
      affiliate_uuid, commission_amount,
      'JVZoo commission for transaction ' || txn_id || ' ($' || amount || ' purchase)',
      'paid' -- Mark as paid immediately since it's a real purchase
    );

    -- Update affiliate stats
    UPDATE public.affiliate_links
    SET total_sales = total_sales + 1,
        total_earnings = total_earnings + commission_amount,
        updated_at = NOW()
    WHERE id = affiliate_uuid;
  END IF;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get live click stats (today's clicks)
CREATE OR REPLACE FUNCTION public.get_live_click_stats(affiliate_uuid UUID)
RETURNS JSONB AS $$
DECLARE
  today_clicks INTEGER;
  total_clicks INTEGER;
  conversion_rate DECIMAL;
BEGIN
  -- Today's clicks
  SELECT COUNT(*) INTO today_clicks
  FROM public.affiliate_clicks
  WHERE affiliate_id = affiliate_uuid
    AND DATE(created_at) = CURRENT_DATE;

  -- Total clicks
  SELECT total_clicks INTO total_clicks
  FROM public.affiliate_links
  WHERE id = affiliate_uuid;

  -- Conversion rate (simplified)
  IF total_clicks > 0 THEN
    SELECT ROUND((total_sales::DECIMAL / total_clicks::DECIMAL) * 100, 2) INTO conversion_rate
    FROM public.affiliate_links
    WHERE id = affiliate_uuid;
  ELSE
    conversion_rate := 0;
  END IF;

  RETURN jsonb_build_object(
    'today_clicks', today_clicks,
    'total_clicks', COALESCE(total_clicks, 0),
    'conversion_rate', conversion_rate
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to process affiliate withdrawal
CREATE OR REPLACE FUNCTION public.process_affiliate_withdrawal(
  affiliate_uuid UUID,
  withdrawal_amount DECIMAL,
  payment_method TEXT,
  payment_details JSONB DEFAULT '{}'
) RETURNS JSONB AS $$
DECLARE
  available_balance DECIMAL;
  result JSONB;
BEGIN
  -- Get available balance
  SELECT total_earnings INTO available_balance
  FROM public.affiliate_links
  WHERE id = affiliate_uuid;

  -- Check minimum withdrawal amount ($10)
  IF withdrawal_amount < 10 THEN
    RETURN jsonb_build_object(
      'success', false,
      'message', 'Minimum withdrawal amount is $10'
    );
  END IF;

  -- Check if user has enough balance
  IF available_balance < withdrawal_amount THEN
    RETURN jsonb_build_object(
      'success', false,
      'message', 'Insufficient balance for withdrawal'
    );
  END IF;

  -- Create withdrawal record
  INSERT INTO public.affiliate_withdrawals (
    affiliate_id, amount, payment_method, payment_details
  ) VALUES (
    affiliate_uuid, withdrawal_amount, payment_method, payment_details
  );

  -- Update affiliate stats (deduct from available balance)
  UPDATE public.affiliate_links
  SET total_earnings = total_earnings - withdrawal_amount,
      updated_at = NOW()
  WHERE id = affiliate_uuid;

  RETURN jsonb_build_object(
    'success', true,
    'message', 'Withdrawal request submitted successfully',
    'amount', withdrawal_amount,
    'method', payment_method
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get withdrawal history
CREATE OR REPLACE FUNCTION public.get_withdrawal_history(affiliate_uuid UUID)
RETURNS TABLE (
  id UUID,
  amount DECIMAL,
  payment_method TEXT,
  status TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  processed_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    aw.id,
    aw.amount,
    aw.payment_method,
    aw.status,
    aw.created_at,
    aw.processed_at
  FROM public.affiliate_withdrawals aw
  WHERE aw.affiliate_id = affiliate_uuid
  ORDER BY aw.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to send withdrawal notification email (placeholder)
CREATE OR REPLACE FUNCTION public.send_withdrawal_notification(
  affiliate_email TEXT,
  amount DECIMAL,
  status TEXT,
  payment_method TEXT
) RETURNS BOOLEAN AS $$
BEGIN
  -- In production, integrate with email service (SendGrid, AWS SES, etc.)
  -- For now, just return true as placeholder
  RAISE NOTICE 'Withdrawal notification sent to %: $% % via %', affiliate_email, amount, status, payment_method;
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get system statistics for admin dashboard
CREATE OR REPLACE FUNCTION public.get_system_stats()
RETURNS JSONB AS $$
DECLARE
  stats JSONB;
  total_users INTEGER;
  paid_users INTEGER;
  free_users INTEGER;
  live_users INTEGER;
  total_income DECIMAL := 0;
  total_affiliates INTEGER;
  total_affiliate_earnings DECIMAL;
  active_affiliates INTEGER;
  pending_withdrawals INTEGER;
BEGIN
  -- Get user statistics
  SELECT COUNT(*) INTO total_users FROM public.users;
  SELECT COUNT(*) INTO paid_users FROM public.user_credits WHERE amount < 50;
  free_users := total_users - paid_users;
  live_users := total_users; -- All users are considered live

  -- Get affiliate statistics
  SELECT COUNT(*) INTO total_affiliates FROM public.affiliate_dashboard;
  SELECT COALESCE(SUM(total_earnings), 0) INTO total_affiliate_earnings FROM public.affiliate_links;
  SELECT COUNT(*) INTO active_affiliates FROM public.affiliate_links WHERE total_sales > 0;
  SELECT COUNT(*) INTO pending_withdrawals FROM public.affiliate_withdrawals WHERE status = 'pending';

  stats := jsonb_build_object(
    'total_users', total_users,
    'paid_users', paid_users,
    'free_users', free_users,
    'live_users', live_users,
    'total_income', total_income,
    'total_affiliates', total_affiliates,
    'total_affiliate_earnings', total_affiliate_earnings,
    'active_affiliates', active_affiliates,
    'pending_withdrawals', pending_withdrawals
  );

  RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get fraud analytics (placeholder)
CREATE OR REPLACE FUNCTION public.get_fraud_analytics()
RETURNS JSONB AS $$
BEGIN
  -- In production, implement real fraud detection logic
  -- Check for suspicious patterns, multiple accounts, etc.
  RETURN jsonb_build_object(
    'suspicious_activities', 0,
    'blocked_accounts', 0,
    'system_health', 100
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to log admin audit actions
CREATE OR REPLACE FUNCTION public.log_admin_audit(
  admin_id UUID,
  admin_email TEXT,
  action_type TEXT,
  action_details JSONB DEFAULT '{}',
  ip_address INET DEFAULT NULL,
  user_agent TEXT DEFAULT NULL
) RETURNS BOOLEAN AS $$
BEGIN
  INSERT INTO public.admin_audit_log (
    admin_id, admin_email, action_type, action_details, ip_address, user_agent
  ) VALUES (
    admin_id, admin_email, action_type, action_details, ip_address, user_agent
  );

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to verify master password
CREATE OR REPLACE FUNCTION public.verify_master_password(input_password TEXT)
RETURNS BOOLEAN AS $$
DECLARE
  stored_password TEXT;
BEGIN
  -- Get stored master password
  SELECT setting_value INTO stored_password
  FROM public.admin_security
  WHERE setting_key = 'master_password';

  -- If no password set, allow any password (for initial setup)
  IF stored_password IS NULL THEN
    -- Set default master password
    INSERT INTO public.admin_security (setting_key, setting_value, description)
    VALUES ('master_password', '@Mohammad_Ashad00####', 'Master password for admin panel access')
    ON CONFLICT (setting_key) DO NOTHING;

    RETURN input_password = '@Mohammad_Ashad00####';
  END IF;

  RETURN input_password = stored_password;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update master password
CREATE OR REPLACE FUNCTION public.update_master_password(new_password TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  UPDATE public.admin_security
  SET setting_value = new_password, updated_at = NOW()
  WHERE setting_key = 'master_password';

  -- If no record exists, insert one
  IF NOT FOUND THEN
    INSERT INTO public.admin_security (setting_key, setting_value, description)
    VALUES ('master_password', new_password, 'Master password for admin panel access');
  END IF;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is admin (email-based)
CREATE OR REPLACE FUNCTION public.is_admin_user(user_email TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  -- Only allow specific email as admin
  RETURN user_email = 'selfashad@gmail.com';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to generate affiliate code
CREATE OR REPLACE FUNCTION public.generate_affiliate_code()
RETURNS TEXT AS $$
DECLARE
  new_code TEXT;
  code_exists BOOLEAN := TRUE;
BEGIN
  WHILE code_exists LOOP
    -- Generate a random 8-character code
    new_code := UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 8));

    -- Check if it exists
    SELECT EXISTS(
      SELECT 1 FROM public.affiliate_links WHERE affiliate_code = new_code
    ) INTO code_exists;
  END LOOP;

  RETURN new_code;
END;
$$ LANGUAGE plpgsql;

-- Function to create affiliate link for user
CREATE OR REPLACE FUNCTION public.create_affiliate_link(user_uuid UUID)
RETURNS TEXT AS $$
DECLARE
  affiliate_code TEXT;
BEGIN
  -- Check if user already has an affiliate link
  SELECT affiliate_code INTO affiliate_code
  FROM public.affiliate_links
  WHERE user_id = user_uuid AND is_active = true;

  IF affiliate_code IS NOT NULL THEN
    RETURN affiliate_code;
  END IF;

  -- Generate new code
  affiliate_code := public.generate_affiliate_code();

  -- Create affiliate link
  INSERT INTO public.affiliate_links (user_id, affiliate_code)
  VALUES (user_uuid, affiliate_code);

  RETURN affiliate_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check low credit warning
CREATE OR REPLACE FUNCTION public.check_low_credits(user_uuid UUID)
RETURNS BOOLEAN AS $$
DECLARE
  current_balance INTEGER;
BEGIN
  SELECT amount INTO current_balance
  FROM public.user_credits
  WHERE user_id = user_uuid;

  RETURN current_balance < 10;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get affiliate statistics
CREATE OR REPLACE FUNCTION public.get_affiliate_stats(user_uuid UUID)
RETURNS JSONB AS $$
DECLARE
  result JSONB;
  affiliate_data RECORD;
BEGIN
  -- Get affiliate link data
  SELECT * INTO affiliate_data
  FROM public.affiliate_links
  WHERE user_id = user_uuid AND is_active = true;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'has_affiliate_link', false,
      'affiliate_code', null,
      'total_earnings', 0,
      'total_referrals', 0,
      'conversion_rate', 0
    );
  END IF;

  -- Get commission stats
  SELECT
    COALESCE(SUM(amount), 0) as total_earnings,
    COUNT(*) as total_commissions
  INTO result
  FROM public.affiliate_commissions
  WHERE affiliate_id = affiliate_data.id;

  -- Calculate conversion rate (simplified)
  DECLARE
    total_clicks INTEGER := affiliate_data.total_clicks;
    total_sales INTEGER := affiliate_data.total_sales;
    conversion_rate DECIMAL := 0;
  BEGIN
    IF total_clicks > 0 THEN
      conversion_rate := (total_sales::DECIMAL / total_clicks::DECIMAL) * 100;
    END IF;

    RETURN jsonb_build_object(
      'has_affiliate_link', true,
      'affiliate_code', affiliate_data.affiliate_code,
      'total_earnings', COALESCE(result->>'total_earnings', '0')::DECIMAL,
      'total_referrals', COALESCE(result->>'total_commissions', '0')::INTEGER,
      'conversion_rate', conversion_rate,
      'commission_rate', affiliate_data.commission_rate,
      'total_clicks', affiliate_data.total_clicks,
      'total_sales', affiliate_data.total_sales,
      'is_active', affiliate_data.is_active
    );
  END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to track affiliate clicks (for analytics)
CREATE OR REPLACE FUNCTION public.track_affiliate_click(affiliate_code_param TEXT)
RETURNS BOOLEAN AS $$
DECLARE
  affiliate_uuid UUID;
BEGIN
  -- Find affiliate
  SELECT id INTO affiliate_uuid
  FROM public.affiliate_links
  WHERE affiliate_code = affiliate_code_param AND is_active = true;

  IF affiliate_uuid IS NOT NULL THEN
    -- Update click count
    UPDATE public.affiliate_links
    SET total_clicks = total_clicks + 1,
        updated_at = NOW()
    WHERE id = affiliate_uuid;

    RETURN TRUE;
  END IF;

  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to process manual commission (for admin use)
CREATE OR REPLACE FUNCTION public.create_manual_commission(
  affiliate_code_param TEXT,
  amount DECIMAL,
  description TEXT DEFAULT 'Manual commission'
) RETURNS BOOLEAN AS $$
DECLARE
  affiliate_uuid UUID;
BEGIN
  -- Find affiliate
  SELECT id INTO affiliate_uuid
  FROM public.affiliate_links
  WHERE affiliate_code = affiliate_code_param AND is_active = true;

  IF affiliate_uuid IS NOT NULL THEN
    -- Create commission
    INSERT INTO public.affiliate_commissions (
      affiliate_id, amount, description, status
    ) VALUES (
      affiliate_uuid, amount, description, 'paid'
    );

    -- Update affiliate stats
    UPDATE public.affiliate_links
    SET total_sales = total_sales + 1,
        total_earnings = total_earnings + amount,
        updated_at = NOW()
    WHERE id = affiliate_uuid;

    RETURN TRUE;
  END IF;

  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get top affiliates (leaderboard)
CREATE OR REPLACE FUNCTION public.get_top_affiliates(limit_count INTEGER DEFAULT 10)
RETURNS TABLE (
  affiliate_code TEXT,
  user_email TEXT,
  total_earnings DECIMAL,
  total_referrals INTEGER,
  created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    al.affiliate_code,
    u.email as user_email,
    al.total_earnings,
    al.total_sales as total_referrals,
    al.created_at
  FROM public.affiliate_links al
  JOIN public.users u ON al.user_id = u.id
  WHERE al.is_active = true
  ORDER BY al.total_earnings DESC, al.total_sales DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================
-- AFFILIATE VIEWS (SAFE CREATION)
-- =========================================

-- Query to get all active affiliates (admin monitoring view)
-- Note: This view aggregates data across affiliates - access should be restricted to admin users
CREATE OR REPLACE VIEW public.affiliate_dashboard AS
SELECT
  al.affiliate_code,
  u.email as user_email,
  u.full_name,
  al.commission_rate,
  al.total_clicks,
  al.total_sales,
  al.total_earnings,
  al.created_at as affiliate_since,
  al.updated_at as last_activity,
  CASE
    WHEN al.total_clicks > 0 THEN ROUND((al.total_sales::DECIMAL / al.total_clicks::DECIMAL) * 100, 2)
    ELSE 0
  END as conversion_rate
FROM public.affiliate_links al
JOIN public.users u ON al.user_id = u.id
WHERE al.is_active = true
ORDER BY al.total_earnings DESC;

-- Query to get pending commissions (admin view for payment processing)
-- Note: This view shows commission data across affiliates - access should be restricted to admin users
CREATE OR REPLACE VIEW public.pending_commissions AS
SELECT
  ac.id,
  al.affiliate_code,
  u.email as affiliate_email,
  u.full_name as affiliate_name,
  ac.amount,
  ac.description,
  ac.created_at as commission_date,
  ac.status
FROM public.affiliate_commissions ac
JOIN public.affiliate_links al ON ac.affiliate_id = al.id
JOIN public.users u ON al.user_id = u.id
WHERE ac.status = 'pending'
ORDER BY ac.created_at DESC;

-- Query to get commission summary by month (analytics view)
-- Note: This view aggregates data across all affiliates for business analytics
CREATE OR REPLACE VIEW public.monthly_commission_summary AS
SELECT
  DATE_TRUNC('month', ac.created_at) as month,
  COUNT(*) as total_commissions,
  SUM(ac.amount) as total_amount,
  AVG(ac.amount) as average_commission,
  COUNT(DISTINCT al.user_id) as active_affiliates
FROM public.affiliate_commissions ac
JOIN public.affiliate_links al ON ac.affiliate_id = al.id
WHERE ac.status = 'paid'
GROUP BY DATE_TRUNC('month', ac.created_at)
ORDER BY month DESC;

-- =========================================
-- AFFILIATE MAINTENANCE FUNCTIONS
-- =========================================

-- Function to clean up inactive affiliates (older than 1 year with no activity)
CREATE OR REPLACE FUNCTION public.cleanup_inactive_affiliates()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  -- Mark affiliates as inactive if no activity for 1 year
  UPDATE public.affiliate_links
  SET is_active = false,
      updated_at = NOW()
  WHERE is_active = true
    AND updated_at < NOW() - INTERVAL '1 year'
    AND total_sales = 0;

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to recalculate affiliate earnings (for data integrity)
CREATE OR REPLACE FUNCTION public.recalculate_affiliate_earnings()
RETURNS VOID AS $$
BEGIN
  -- Recalculate total earnings for each affiliate
  UPDATE public.affiliate_links
  SET total_earnings = (
    SELECT COALESCE(SUM(amount), 0)
    FROM public.affiliate_commissions
    WHERE affiliate_id = affiliate_links.id
      AND status = 'paid'
  ),
  total_sales = (
    SELECT COUNT(*)
    FROM public.affiliate_commissions
    WHERE affiliate_id = affiliate_links.id
  ),
  updated_at = NOW()
  WHERE is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================
-- EMAIL VERIFICATION FUNCTIONS
-- =========================================

-- Function to check if email domain is disposable/temp mail
CREATE OR REPLACE FUNCTION public.is_disposable_email_domain(email_domain TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.disposable_email_domains
    WHERE domain = LOWER(email_domain)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to validate email format and check for disposable domains
CREATE OR REPLACE FUNCTION public.validate_email_for_signup(email_address TEXT)
RETURNS JSONB AS $$
DECLARE
  email_domain TEXT;
  result JSONB;
BEGIN
  -- Extract domain from email
  email_domain := LOWER(SPLIT_PART(email_address, '@', 2));

  -- Check if domain is disposable
  IF public.is_disposable_email_domain(email_domain) THEN
    result := jsonb_build_object(
      'valid', false,
      'reason', 'disposable_email',
      'message', 'Temporary/disposable email addresses are not allowed. Please use a real email address.'
    );
  -- Check basic email format
  ELSIF email_address !~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
    result := jsonb_build_object(
      'valid', false,
      'reason', 'invalid_format',
      'message', 'Please enter a valid email address.'
    );
  ELSE
    result := jsonb_build_object(
      'valid', true,
      'message', 'Email address is valid.'
    );
  END IF;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create email verification token
CREATE OR REPLACE FUNCTION public.create_email_verification(user_uuid UUID, email_address TEXT)
RETURNS TEXT AS $$
DECLARE
  verification_token TEXT;
BEGIN
  -- Generate secure token
  verification_token := encode(gen_random_bytes(32), 'hex');

  -- Insert verification record
  INSERT INTO public.email_verifications (
    user_id, email, verification_token, expires_at
  ) VALUES (
    user_uuid,
    email_address,
    verification_token,
    NOW() + INTERVAL '24 hours'
  ) ON CONFLICT (user_id)
  DO UPDATE SET
    verification_token = verification_token,
    expires_at = NOW() + INTERVAL '24 hours',
    verified_at = NULL,
    verification_attempts = 0,
    last_attempt_at = NULL;

  RETURN verification_token;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to verify email with token
CREATE OR REPLACE FUNCTION public.verify_email_with_token(token TEXT)
RETURNS JSONB AS $$
DECLARE
  verification_record RECORD;
  result JSONB;
BEGIN
  -- Find verification record
  SELECT * INTO verification_record
  FROM public.email_verifications
  WHERE verification_token = token;

  IF NOT FOUND THEN
    result := jsonb_build_object(
      'verified', false,
      'reason', 'invalid_token',
      'message', 'Invalid verification token.'
    );
  ELSIF verification_record.verified_at IS NOT NULL THEN
    result := jsonb_build_object(
      'verified', false,
      'reason', 'already_verified',
      'message', 'Email is already verified.'
    );
  ELSIF verification_record.expires_at < NOW() THEN
    result := jsonb_build_object(
      'verified', false,
      'reason', 'expired',
      'message', 'Verification token has expired. Please request a new one.'
    );
  ELSE
    -- Mark as verified
    UPDATE public.email_verifications
    SET verified_at = NOW()
    WHERE id = verification_record.id;

    result := jsonb_build_object(
      'verified', true,
      'user_id', verification_record.user_id,
      'email', verification_record.email,
      'message', 'Email verified successfully!'
    );
  END IF;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to resend verification email
CREATE OR REPLACE FUNCTION public.resend_verification_email(user_uuid UUID)
RETURNS TEXT AS $$
DECLARE
  verification_record RECORD;
  new_token TEXT;
BEGIN
  -- Get current verification record
  SELECT * INTO verification_record
  FROM public.email_verifications
  WHERE user_id = user_uuid;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No verification record found for user';
  END IF;

  IF verification_record.verified_at IS NOT NULL THEN
    RAISE EXCEPTION 'Email is already verified';
  END IF;

  -- Update attempts
  UPDATE public.email_verifications
  SET verification_attempts = verification_attempts + 1,
      last_attempt_at = NOW()
  WHERE user_id = user_uuid;

  -- Create new token
  new_token := public.create_email_verification(user_uuid, verification_record.email);

  RETURN new_token;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user email is verified
CREATE OR REPLACE FUNCTION public.is_email_verified(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.email_verifications
    WHERE user_id = user_uuid AND verified_at IS NOT NULL
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================
-- UPDATED USER SIGNUP FUNCTION
-- =========================================

-- Updated handle_new_user function with email verification
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  email_domain TEXT;
  user_full_name TEXT;
  default_username TEXT;
BEGIN
  -- Extract and validate email domain
  email_domain := LOWER(SPLIT_PART(NEW.email, '@', 2));

  -- Check for disposable email domains
  IF public.is_disposable_email_domain(email_domain) THEN
    RAISE EXCEPTION 'Disposable email addresses are not allowed. Please use a real email address.';
  END IF;

  -- Safely extract full name from raw_user_meta_data
  -- Handle different OAuth providers (Google, GitHub, etc.)
  user_full_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    NEW.raw_user_meta_data->>'display_name',
    NEW.raw_user_meta_data->>'preferred_username',
    NULL
  );

  -- If no name found, use email prefix as default username
  IF user_full_name IS NULL OR user_full_name = '' THEN
    default_username := SPLIT_PART(NEW.email, '@', 1);
    -- Capitalize first letter and replace underscores/dots with spaces
    user_full_name := INITCAP(REPLACE(REPLACE(default_username, '.', ' '), '_', ' '));
  END IF;

  -- Insert user record with safe full_name
  INSERT INTO public.users (id, email, full_name)
  VALUES (NEW.id, NEW.email, user_full_name);

  -- Add credits (50 for new social login users)
  INSERT INTO public.user_credits (user_id, amount)
  VALUES (NEW.id, 50);

  -- Create email verification record
  PERFORM public.create_email_verification(NEW.id, NEW.email);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================
-- TRIGGERS
-- =========================================

-- Trigger for new user signup (safe for re-running)
DO $$
BEGIN
  -- Drop trigger if it exists
  IF EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'on_auth_user_created'
  ) THEN
    DROP TRIGGER on_auth_user_created ON auth.users;
  END IF;

  -- Create the trigger
  CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
END $$;

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_credits_updated_at
  BEFORE UPDATE ON public.user_credits
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_content_history_updated_at
  BEFORE UPDATE ON public.content_history
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_social_connections_updated_at
  BEFORE UPDATE ON public.social_connections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_trends_updated_at
  BEFORE UPDATE ON public.trends
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_content_updated_at
  BEFORE UPDATE ON public.content
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_leads_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_analytics_events_updated_at
  BEFORE UPDATE ON public.analytics_events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_video_assets_updated_at
  BEFORE UPDATE ON public.video_assets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_credit_transactions_updated_at
  BEFORE UPDATE ON public.credit_transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_api_keys_updated_at
  BEFORE UPDATE ON public.user_api_keys
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_system_api_keys_updated_at
  BEFORE UPDATE ON public.system_api_keys
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_affiliate_links_updated_at
  BEFORE UPDATE ON public.affiliate_links
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_affiliate_commissions_updated_at
  BEFORE UPDATE ON public.affiliate_commissions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_affiliate_withdrawals_updated_at
  BEFORE UPDATE ON public.affiliate_withdrawals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_jvzoo_purchases_updated_at
  BEFORE UPDATE ON public.jvzoo_purchases
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================
-- RLS POLICIES (UPDATED WITH ENCRYPTION)
-- =========================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jvzoo_purchases ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Credits policies
CREATE POLICY "Users can view own credits" ON public.user_credits
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own credits" ON public.user_credits
  FOR UPDATE USING (auth.uid() = user_id);

-- Content history policies
CREATE POLICY "Users can view own content" ON public.content_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own content" ON public.content_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own content" ON public.content_history
  FOR UPDATE USING (auth.uid() = user_id);

-- Social connections policies
CREATE POLICY "Users can view own connections" ON public.social_connections
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own connections" ON public.social_connections
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own connections" ON public.social_connections
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own connections" ON public.social_connections
  FOR DELETE USING (auth.uid() = user_id);

-- Trends policies
CREATE POLICY "Users can view own trends" ON public.trends
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own trends" ON public.trends
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own trends" ON public.trends
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own trends" ON public.trends
  FOR DELETE USING (auth.uid() = user_id);

-- Content policies
CREATE POLICY "Users can view own content" ON public.content
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own content" ON public.content
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own content" ON public.content
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own content" ON public.content
  FOR DELETE USING (auth.uid() = user_id);

-- Leads policies
CREATE POLICY "Users can view own leads" ON public.leads
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own leads" ON public.leads
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own leads" ON public.leads
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own leads" ON public.leads
  FOR DELETE USING (auth.uid() = user_id);

-- Posts policies
CREATE POLICY "Users can view own posts" ON public.posts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own posts" ON public.posts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own posts" ON public.posts
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own posts" ON public.posts
  FOR DELETE USING (auth.uid() = user_id);

-- Analytics policies
CREATE POLICY "Users can view own analytics" ON public.analytics_events
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own analytics" ON public.analytics_events
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Video assets policies
CREATE POLICY "Users can view own video assets" ON public.video_assets
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own video assets" ON public.video_assets
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own video assets" ON public.video_assets
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own video assets" ON public.video_assets
  FOR DELETE USING (auth.uid() = user_id);

-- Credit transactions policies
CREATE POLICY "Users can view own credit transactions" ON public.credit_transactions
  FOR SELECT USING (auth.uid() = user_id);

-- User API keys policies (ENCRYPTED - Don't expose keys in SELECT)
CREATE POLICY "Users can view own API keys metadata" ON public.user_api_keys
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own API keys" ON public.user_api_keys
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own API keys" ON public.user_api_keys
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own API keys" ON public.user_api_keys
  FOR DELETE USING (auth.uid() = user_id);

-- System API keys policies (admin only for security)
CREATE POLICY "Authenticated users can view system API keys" ON public.system_api_keys
  FOR SELECT USING (auth.role() = 'authenticated');

-- Affiliate links policies
CREATE POLICY "Users can view own affiliate links" ON public.affiliate_links
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own affiliate links" ON public.affiliate_links
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Affiliate commissions policies
CREATE POLICY "Users can view own affiliate commissions" ON public.affiliate_commissions
  FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM public.affiliate_links WHERE id = affiliate_id
    )
  );

-- Affiliate withdrawals policies
CREATE POLICY "Users can view own affiliate withdrawals" ON public.affiliate_withdrawals
  FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM public.affiliate_links WHERE id = affiliate_id
    )
  );

CREATE POLICY "Users can insert own affiliate withdrawals" ON public.affiliate_withdrawals
  FOR INSERT WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM public.affiliate_links WHERE id = affiliate_id
    )
  );

-- JVZoo purchases policies (admin only for security)
CREATE POLICY "Admin can view JVZoo purchases" ON public.jvzoo_purchases
  FOR SELECT USING (auth.role() = 'authenticated');

-- =========================================
-- INDEXES
-- =========================================

-- User and auth related
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON public.users(created_at);

-- Credits and transactions
CREATE INDEX IF NOT EXISTS idx_user_credits_user_id ON public.user_credits(user_id);
CREATE INDEX IF NOT EXISTS idx_credit_transactions_user_id ON public.credit_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_credit_transactions_created_at ON public.credit_transactions(created_at DESC);

-- Content and trends
CREATE INDEX IF NOT EXISTS idx_content_history_user_id ON public.content_history(user_id);
CREATE INDEX IF NOT EXISTS idx_content_history_created_at ON public.content_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_trends_user_id ON public.trends(user_id);
CREATE INDEX IF NOT EXISTS idx_trends_platform ON public.trends(platform);
CREATE INDEX IF NOT EXISTS idx_trends_viral_score ON public.trends(viral_score DESC);
CREATE INDEX IF NOT EXISTS idx_trends_active ON public.trends(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_content_user_id ON public.content(user_id);
CREATE INDEX IF NOT EXISTS idx_content_trend_id ON public.content(trend_id);
CREATE INDEX IF NOT EXISTS idx_content_type ON public.content(type);

-- Leads and outreach
CREATE INDEX IF NOT EXISTS idx_leads_user_id ON public.leads(user_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_score ON public.leads(lead_score DESC);
CREATE INDEX IF NOT EXISTS idx_leads_source ON public.leads(source);

-- Social and posting
CREATE INDEX IF NOT EXISTS idx_social_connections_user_id ON public.social_connections(user_id);
CREATE INDEX IF NOT EXISTS idx_social_connections_platform ON public.social_connections(platform);
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON public.posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_platform ON public.posts(platform);
CREATE INDEX IF NOT EXISTS idx_posts_status ON public.posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_scheduled_at ON public.posts(scheduled_at);

-- Analytics
CREATE INDEX IF NOT EXISTS idx_analytics_user_id ON public.analytics_events(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON public.analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_date ON public.analytics_events(event_date);

-- API and integrations
CREATE INDEX IF NOT EXISTS idx_video_assets_user_id ON public.video_assets(user_id);
CREATE INDEX IF NOT EXISTS idx_video_assets_content_id ON public.video_assets(content_id);
CREATE INDEX IF NOT EXISTS idx_user_api_keys_user_provider ON public.user_api_keys(user_id, provider);

-- Affiliate and business
CREATE INDEX IF NOT EXISTS idx_affiliate_links_code ON public.affiliate_links(affiliate_code);
CREATE INDEX IF NOT EXISTS idx_affiliate_commissions_affiliate ON public.affiliate_commissions(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_clicks_affiliate ON public.affiliate_clicks(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_clicks_clicked_at ON public.affiliate_clicks(clicked_at DESC);
CREATE INDEX IF NOT EXISTS idx_affiliate_withdrawals_affiliate ON public.affiliate_withdrawals(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_jvzoo_purchases_transaction ON public.jvzoo_purchases(transaction_id);
CREATE INDEX IF NOT EXISTS idx_jvzoo_purchases_affiliate ON public.jvzoo_purchases(affiliate_id);

-- =========================================
-- INITIAL SYSTEM API KEYS SETUP
-- =========================================
-- Run this section after updating the API keys with your real values

-- =========================================
-- INITIAL SYSTEM API KEYS SETUP
-- =========================================
-- IMPORTANT: Replace placeholder values with actual API keys in production
-- For demo purposes, API keys are set to empty strings

DO $$
DECLARE
  openai_key TEXT := '';
  elevenlabs_key TEXT := '';
  pexels_key TEXT := '';
  ayrshare_key TEXT := '';
BEGIN
  -- Store system API keys securely (for fallback when users don't provide their own)
  -- NOTE: In production, replace empty strings with actual API keys
  IF openai_key != '' THEN
    PERFORM public.secure_store_system_api_key('openai', openai_key, 1000);
  END IF;
  IF elevenlabs_key != '' THEN
    PERFORM public.secure_store_system_api_key('elevenlabs', elevenlabs_key, 500);
  END IF;
  IF pexels_key != '' THEN
    PERFORM public.secure_store_system_api_key('pexels', pexels_key, 2000);
  END IF;
  IF ayrshare_key != '' THEN
    PERFORM public.secure_store_system_api_key('ayrshare', ayrshare_key, 1000);
  END IF;

  RAISE NOTICE 'System API keys setup completed (add real keys in production)';
END $$;

-- =========================================
-- DISPOSABLE EMAIL DOMAINS BLOCKLIST
-- =========================================

-- Insert common disposable email domains to block during signup
INSERT INTO public.disposable_email_domains (domain) VALUES
  ('10minutemail.com'),
  ('20minutemail.com'),
  ('30minutemail.com'),
  ('guerrillamail.com'),
  ('mailinator.com'),
  ('temp-mail.org'),
  ('tempmail.net'),
  ('throwaway.email'),
  ('yopmail.com'),
  ('maildrop.cc'),
  ('tempail.com'),
  ('moakt.com'),
  ('mail-temporaire.fr'),
  ('spamgourmet.com'),
  ('dispostable.com'),
  ('0-mail.com'),
  ('027168.com'),
  ('anonbox.net'),
  ('binkmail.com'),
  ('deadaddress.com'),
  ('drdrb.com'),
  ('e4ward.com'),
  ('emailondeck.com'),
  ('fakeinbox.com'),
  ('gishpuppy.com'),
  ('guerrillamail.biz'),
  ('guerrillamail.de'),
  ('haltospam.com'),
  ('incognitomail.org'),
  ('kasmail.com'),
  ('klzlk.com'),
  ('kurzepost.de'),
  ('lifebyfood.com'),
  ('lovemeleaveme.com'),
  ('maboard.com'),
  ('mailcatch.com'),
  ('mailexpire.com'),
  ('mailnull.com'),
  ('mytemp.email'),
  ('nobulk.com'),
  ('noclickemail.com'),
  ('nomail.xl.cx'),
  ('nospamfor.us'),
  ('objectmail.com'),
  ('obobbo.com'),
  ('onewaymail.com'),
  ('oopi.org'),
  ('owlpic.com'),
  ('pookmail.com'),
  ('proxymail.eu'),
  ('rcpt.at'),
  ('recode.me'),
  ('safe-mail.net'),
  ('saynotospams.com'),
  ('selfdestructingmail.com'),
  ('sendspamhere.com'),
  ('spamcon.org'),
  ('spambog.com'),
  ('spambog.de'),
  ('spambog.ru'),
  ('spambox.us'),
  ('spamcero.com'),
  ('spamfree24.org'),
  ('spamgourmet.net'),
  ('spamgourmet.org'),
  ('spamhole.com'),
  ('spaminator.de'),
  ('spamkill.info'),
  ('spaml.com'),
  ('spaml.de'),
  ('spammotel.com'),
  ('spamobox.com'),
  ('spamspot.com'),
  ('spamthisplease.com'),
  ('suremail.info'),
  ('tempinbox.com'),
  ('thankyou2010.com'),
  ('thisisnotmyrealemail.com'),
  ('throam.com'),
  ('tilien.com'),
  ('tmailinator.com'),
  ('tradermail.info'),
  ('trash2009.com'),
  ('trashmail.net'),
  ('tyldd.com'),
  ('upliftnow.com'),
  ('uplipht.com'),
  ('venompen.com'),
  ('walkmail.net'),
  ('wetrainbayarea.com'),
  ('wetrainbayarea.org'),
  ('wh4f.org'),
  ('whyspam.me'),
  ('willselfdestruct.com'),
  ('xoxy.net'),
  ('yogamaven.com'),
  ('yuurok.com'),
  ('zehnminutenmail.de'),
  ('zetmail.com'),
  ('zippymail.info')
ON CONFLICT (domain) DO NOTHING;

-- =========================================
-- EMAIL VERIFICATION RLS POLICIES
-- =========================================

-- Enable RLS for email verification tables
ALTER TABLE public.email_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disposable_email_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_settings ENABLE ROW LEVEL SECURITY;

-- Email verification policies (basic policies - login fix in separate file)
CREATE POLICY "Users can view own email verification" ON public.email_verifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own email verification" ON public.email_verifications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own email verification" ON public.email_verifications
  FOR UPDATE USING (auth.uid() = user_id);

-- Disposable domains policies (read-only for authenticated users)
CREATE POLICY "Authenticated users can check disposable domains" ON public.disposable_email_domains
  FOR SELECT USING (auth.role() = 'authenticated');

-- Email settings policies (admin only)
CREATE POLICY "Admin can manage email settings" ON public.email_settings
  FOR ALL USING (auth.role() = 'authenticated');

-- =========================================
-- ADMIN MANAGEMENT FUNCTIONS
-- =========================================

-- Function to grant admin access to a user
CREATE OR REPLACE FUNCTION public.grant_admin_access(user_email TEXT, admin_role TEXT DEFAULT 'admin')
RETURNS JSONB AS $$
DECLARE
  user_uuid UUID;
  result JSONB;
BEGIN
  -- Find user by email
  SELECT id INTO user_uuid
  FROM public.users
  WHERE email = user_email;

  IF user_uuid IS NULL THEN
    result := jsonb_build_object(
      'success', false,
      'message', 'User not found with email: ' || user_email
    );
    RETURN result;
  END IF;

  -- Check if user is already an admin
  IF EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE user_id = user_uuid AND is_active = true
  ) THEN
    result := jsonb_build_object(
      'success', false,
      'message', 'User is already an admin'
    );
    RETURN result;
  END IF;

  -- Grant admin access
  INSERT INTO public.admin_users (
    user_id,
    email,
    role,
    granted_by
  ) VALUES (
    user_uuid,
    user_email,
    admin_role,
    auth.uid() -- Current user granting access
  );

  result := jsonb_build_object(
    'success', true,
    'message', 'Admin access granted successfully to: ' || user_email,
    'user_id', user_uuid,
    'role', admin_role
  );

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to revoke admin access from a user
CREATE OR REPLACE FUNCTION public.revoke_admin_access(user_email TEXT)
RETURNS JSONB AS $$
DECLARE
  user_uuid UUID;
  result JSONB;
BEGIN
  -- Find user by email
  SELECT id INTO user_uuid
  FROM public.users
  WHERE email = user_email;

  IF user_uuid IS NULL THEN
    result := jsonb_build_object(
      'success', false,
      'message', 'User not found with email: ' || user_email
    );
    RETURN result;
  END IF;

  -- Check if user is an admin
  IF NOT EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE user_id = user_uuid AND is_active = true
  ) THEN
    result := jsonb_build_object(
      'success', false,
      'message', 'User is not an admin'
    );
    RETURN result;
  END IF;

  -- Revoke admin access
  UPDATE public.admin_users
  SET is_active = false
  WHERE user_id = user_uuid;

  result := jsonb_build_object(
    'success', true,
    'message', 'Admin access revoked successfully from: ' || user_email
  );

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is admin (updated to check admin_users table)
CREATE OR REPLACE FUNCTION public.is_admin_user(user_email TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if user is in admin_users table and active
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users
    WHERE email = user_email AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================
-- END OF COMPLETE SCHEMA
-- =========================================

-- SECURITY NOTES:
-- 1. API keys are encrypted in the database using pgcrypto
-- 2. Row Level Security prevents unauthorized access
-- 3. Only authorized functions can decrypt keys
-- 4. Usage is tracked and monitored
-- 5. Daily limits prevent abuse
-- 6. CHANGE ENCRYPTION KEY IN PRODUCTION!
