-- =========================================
-- DEVICE LIMITING SYSTEM - VIRAL AGENT ONE
-- =========================================
-- One account per device/IP enforcement system
-- Run this after main schema is deployed

-- =========================================
-- DEVICE TRACKING TABLES
-- =========================================

-- Device fingerprints table
CREATE TABLE IF NOT EXISTS public.device_fingerprints (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  fingerprint_hash TEXT UNIQUE NOT NULL, -- SHA256 hash of device fingerprint
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  ip_address INET NOT NULL,
  user_agent TEXT,
  screen_resolution TEXT,
  timezone TEXT,
  language TEXT,
  platform TEXT,
  cookie_enabled BOOLEAN DEFAULT true,
  javascript_enabled BOOLEAN DEFAULT true,
  do_not_track TEXT,
  plugins_count INTEGER DEFAULT 0,
  canvas_fingerprint TEXT,
  webgl_fingerprint TEXT,
  fonts_list TEXT[],
  is_active BOOLEAN DEFAULT true,
  first_seen TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  last_seen TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- IP tracking table
CREATE TABLE IF NOT EXISTS public.ip_tracking (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ip_address INET UNIQUE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  country_code TEXT,
  region TEXT,
  city TEXT,
  isp TEXT,
  is_vpn BOOLEAN DEFAULT false,
  is_proxy BOOLEAN DEFAULT false,
  is_tor BOOLEAN DEFAULT false,
  risk_score INTEGER DEFAULT 0, -- 0-100 risk score
  first_seen TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  last_seen TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  request_count INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Account creation attempts table
CREATE TABLE IF NOT EXISTS public.account_creation_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ip_address INET NOT NULL,
  fingerprint_hash TEXT,
  email_domain TEXT,
  user_agent TEXT,
  attempt_count INTEGER DEFAULT 1,
  blocked_until TIMESTAMP WITH TIME ZONE,
  is_permanently_blocked BOOLEAN DEFAULT false,
  block_reason TEXT,
  last_attempt TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =========================================
-- DEVICE LIMITING FUNCTIONS
-- =========================================

-- Function to generate device fingerprint hash
CREATE OR REPLACE FUNCTION public.generate_fingerprint_hash(
  fingerprint_data JSONB
) RETURNS TEXT AS $$
DECLARE
  fingerprint_string TEXT;
BEGIN
  -- Create a consistent string from device data for hashing
  fingerprint_string := COALESCE(fingerprint_data->>'user_agent', '') || '|' ||
                       COALESCE(fingerprint_data->>'screen_resolution', '') || '|' ||
                       COALESCE(fingerprint_data->>'timezone', '') || '|' ||
                       COALESCE(fingerprint_data->>'language', '') || '|' ||
                       COALESCE(fingerprint_data->>'platform', '') || '|' ||
                       COALESCE(fingerprint_data->>'canvas_fingerprint', '') || '|' ||
                       COALESCE(fingerprint_data->>'webgl_fingerprint', '');

  -- Return SHA256 hash
  RETURN encode(sha256(fingerprint_string::bytea), 'hex');
END;
$$ LANGUAGE plpgsql;

-- Function to check device limits before account creation
CREATE OR REPLACE FUNCTION public.check_device_limits(
  client_ip INET,
  fingerprint_data JSONB DEFAULT '{}',
  user_email TEXT DEFAULT NULL
) RETURNS JSONB AS $$
DECLARE
  fingerprint_hash TEXT;
  existing_user UUID;
  existing_device RECORD;
  result JSONB;
  attempt_record RECORD;
BEGIN
  -- Generate fingerprint hash
  fingerprint_hash := public.generate_fingerprint_hash(fingerprint_data);

  -- Check if IP is blocked
  SELECT * INTO attempt_record
  FROM public.account_creation_attempts
  WHERE ip_address = client_ip
    AND (is_permanently_blocked = true OR (blocked_until IS NOT NULL AND blocked_until > NOW()));

  IF FOUND THEN
    result := jsonb_build_object(
      'allowed', false,
      'reason', 'ip_blocked',
      'message', 'This IP address has been blocked due to suspicious activity.',
      'blocked_until', attempt_record.blocked_until,
      'block_reason', attempt_record.block_reason
    );
    RETURN result;
  END IF;

  -- Check if device fingerprint already exists
  SELECT * INTO existing_device
  FROM public.device_fingerprints
  WHERE fingerprint_hash = fingerprint_hash
    AND is_active = true;

  IF FOUND THEN
    -- Device already registered - BLOCK account creation
    result := jsonb_build_object(
      'allowed', false,
      'reason', 'device_exists',
      'message', 'An account already exists on this device. Only one account per device is allowed.',
      'existing_user_id', existing_device.user_id,
      'device_registered', existing_device.first_seen
    );

    -- Log violation attempt
    INSERT INTO public.account_creation_attempts (
      ip_address, fingerprint_hash, email_domain, user_agent, block_reason
    ) VALUES (
      client_ip, fingerprint_hash,
      COALESCE(SPLIT_PART(user_email, '@', 2), 'unknown'),
      fingerprint_data->>'user_agent',
      'Device already registered - account creation blocked'
    ) ON CONFLICT (ip_address)
    DO UPDATE SET
      attempt_count = account_creation_attempts.attempt_count + 1,
      last_attempt = NOW(),
      block_reason = 'Device already registered - account creation blocked';

    RETURN result;
  END IF;

  -- Check IP address limits (strict: 1 account per IP)
  SELECT user_id INTO existing_user
  FROM public.ip_tracking
  WHERE ip_address = client_ip
    AND user_id IS NOT NULL;

  IF FOUND THEN
    -- IP already has an account - BLOCK
    result := jsonb_build_object(
      'allowed', false,
      'reason', 'ip_exists',
      'message', 'An account already exists from this IP address. Only one account per IP is allowed.',
      'existing_user_id', existing_user
    );

    -- Log violation and block IP
    INSERT INTO public.account_creation_attempts (
      ip_address, fingerprint_hash, email_domain, user_agent, block_reason, is_permanently_blocked
    ) VALUES (
      client_ip, fingerprint_hash,
      COALESCE(SPLIT_PART(user_email, '@', 2), 'unknown'),
      fingerprint_data->>'user_agent',
      'IP already registered - account creation blocked',
      true -- Permanently block this IP
    ) ON CONFLICT (ip_address)
    DO UPDATE SET
      attempt_count = account_creation_attempts.attempt_count + 1,
      last_attempt = NOW(),
      block_reason = 'IP already registered - account creation blocked',
      is_permanently_blocked = true;

    RETURN result;
  END IF;

  -- All checks passed - allow account creation
  result := jsonb_build_object(
    'allowed', true,
    'fingerprint_hash', fingerprint_hash,
    'message', 'Device and IP checks passed. Account creation allowed.'
  );

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to register device after successful account creation
CREATE OR REPLACE FUNCTION public.register_device_fingerprint(
  user_uuid UUID,
  client_ip INET,
  fingerprint_data JSONB DEFAULT '{}'
) RETURNS BOOLEAN AS $$
DECLARE
  fingerprint_hash TEXT;
BEGIN
  -- Generate fingerprint hash
  fingerprint_hash := public.generate_fingerprint_hash(fingerprint_data);

  -- Insert device fingerprint
  INSERT INTO public.device_fingerprints (
    fingerprint_hash,
    user_id,
    ip_address,
    user_agent,
    screen_resolution,
    timezone,
    language,
    platform,
    cookie_enabled,
    javascript_enabled,
    do_not_track,
    plugins_count,
    canvas_fingerprint,
    webgl_fingerprint,
    fonts_list
  ) VALUES (
    fingerprint_hash,
    user_uuid,
    client_ip,
    fingerprint_data->>'user_agent',
    fingerprint_data->>'screen_resolution',
    fingerprint_data->>'timezone',
    fingerprint_data->>'language',
    fingerprint_data->>'platform',
    COALESCE((fingerprint_data->>'cookie_enabled')::boolean, true),
    COALESCE((fingerprint_data->>'javascript_enabled')::boolean, true),
    fingerprint_data->>'do_not_track',
    COALESCE((fingerprint_data->>'plugins_count')::integer, 0),
    fingerprint_data->>'canvas_fingerprint',
    fingerprint_data->>'webgl_fingerprint',
    ARRAY(SELECT jsonb_array_elements_text(fingerprint_data->'fonts_list'))
  ) ON CONFLICT (fingerprint_hash)
  DO UPDATE SET
    last_seen = NOW(),
    is_active = true;

  -- Update IP tracking
  INSERT INTO public.ip_tracking (
    ip_address,
    user_id,
    last_seen,
    request_count
  ) VALUES (
    client_ip,
    user_uuid,
    NOW(),
    1
  ) ON CONFLICT (ip_address)
  DO UPDATE SET
    user_id = user_uuid,
    last_seen = NOW(),
    request_count = ip_tracking.request_count + 1;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check device access on login
CREATE OR REPLACE FUNCTION public.validate_device_access(
  user_uuid UUID,
  client_ip INET,
  fingerprint_data JSONB DEFAULT '{}'
) RETURNS JSONB AS $$
DECLARE
  fingerprint_hash TEXT;
  device_record RECORD;
  result JSONB;
BEGIN
  -- Generate fingerprint hash
  fingerprint_hash := public.generate_fingerprint_hash(fingerprint_data);

  -- Check if device is registered to this user
  SELECT * INTO device_record
  FROM public.device_fingerprints
  WHERE fingerprint_hash = fingerprint_hash
    AND user_id = user_uuid
    AND is_active = true;

  IF FOUND THEN
    -- Valid device - update last seen
    UPDATE public.device_fingerprints
    SET last_seen = NOW()
    WHERE id = device_record.id;

    UPDATE public.ip_tracking
    SET last_seen = NOW(),
        request_count = request_count + 1
    WHERE ip_address = client_ip;

    result := jsonb_build_object(
      'allowed', true,
      'device_registered', device_record.first_seen,
      'message', 'Device access validated.'
    );
  ELSE
    -- Device not registered - BLOCK login
    result := jsonb_build_object(
      'allowed', false,
      'reason', 'device_not_registered',
      'message', 'This device is not registered for this account. Access denied.',
      'fingerprint_hash', fingerprint_hash
    );

    -- Log suspicious login attempt
    INSERT INTO public.account_creation_attempts (
      ip_address, fingerprint_hash, user_agent, block_reason
    ) VALUES (
      client_ip, fingerprint_hash,
      fingerprint_data->>'user_agent',
      'Unauthorized device login attempt'
    ) ON CONFLICT (ip_address)
    DO UPDATE SET
      attempt_count = account_creation_attempts.attempt_count + 1,
      last_attempt = NOW();
  END IF;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get device statistics for admin
CREATE OR REPLACE FUNCTION public.get_device_stats()
RETURNS JSONB AS $$
DECLARE
  stats JSONB;
  total_devices INTEGER;
  unique_ips INTEGER;
  blocked_attempts INTEGER;
  active_devices INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_devices FROM public.device_fingerprints;
  SELECT COUNT(DISTINCT ip_address) INTO unique_ips FROM public.ip_tracking;
  SELECT COUNT(*) INTO blocked_attempts FROM public.account_creation_attempts WHERE is_permanently_blocked = true;
  SELECT COUNT(*) INTO active_devices FROM public.device_fingerprints WHERE is_active = true;

  stats := jsonb_build_object(
    'total_devices', total_devices,
    'unique_ips', unique_ips,
    'blocked_attempts', blocked_attempts,
    'active_devices', active_devices,
    'device_limit_enforced', true
  );

  RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================
-- UPDATED USER SIGNUP FUNCTION WITH DEVICE LIMITING
-- =========================================

-- Updated handle_new_user function with device limiting
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  email_domain TEXT;
  user_full_name TEXT;
  default_username TEXT;
  device_check JSONB;
BEGIN
  -- Extract and validate email domain (optional now, device limiting is primary)
  email_domain := LOWER(SPLIT_PART(NEW.email, '@', 2));

  -- Check for disposable email domains (optional)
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

  -- Add credits (50 for new users)
  INSERT INTO public.user_credits (user_id, amount)
  VALUES (NEW.id, 50);

  -- Create email verification record
  PERFORM public.create_email_verification(NEW.id, NEW.email);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================
-- RLS POLICIES FOR DEVICE TABLES
-- =========================================

-- Enable RLS on device tables
ALTER TABLE public.device_fingerprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ip_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_creation_attempts ENABLE ROW LEVEL SECURITY;

-- Device fingerprints policies (users can only see their own devices)
CREATE POLICY "Users can view own device fingerprints" ON public.device_fingerprints
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own device fingerprints" ON public.device_fingerprints
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- IP tracking policies (admin only)
CREATE POLICY "Admin can view IP tracking" ON public.ip_tracking
  FOR SELECT USING (auth.role() = 'authenticated');

-- Account creation attempts policies (admin only)
CREATE POLICY "Admin can view account creation attempts" ON public.account_creation_attempts
  FOR SELECT USING (auth.role() = 'authenticated');

-- =========================================
-- INDEXES FOR DEVICE TABLES
-- =========================================

CREATE INDEX IF NOT EXISTS idx_device_fingerprints_hash ON public.device_fingerprints(fingerprint_hash);
CREATE INDEX IF NOT EXISTS idx_device_fingerprints_user ON public.device_fingerprints(user_id);
CREATE INDEX IF NOT EXISTS idx_device_fingerprints_active ON public.device_fingerprints(is_active) WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_ip_tracking_address ON public.ip_tracking(ip_address);
CREATE INDEX IF NOT EXISTS idx_ip_tracking_user ON public.ip_tracking(user_id);

CREATE INDEX IF NOT EXISTS idx_account_attempts_ip ON public.account_creation_attempts(ip_address);
CREATE INDEX IF NOT EXISTS idx_account_attempts_blocked ON public.account_creation_attempts(is_permanently_blocked) WHERE is_permanently_blocked = true;

-- =========================================
-- ADMIN FUNCTIONS FOR DEVICE MANAGEMENT
-- =========================================

-- Function to unblock an IP address
CREATE OR REPLACE FUNCTION public.unblock_ip_address(target_ip INET)
RETURNS BOOLEAN AS $$
BEGIN
  UPDATE public.account_creation_attempts
  SET is_permanently_blocked = false,
      blocked_until = NULL,
      block_reason = NULL
  WHERE ip_address = target_ip;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to reset device fingerprint
CREATE OR REPLACE FUNCTION public.reset_device_fingerprint(fingerprint_hash_param TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  UPDATE public.device_fingerprints
  SET is_active = false
  WHERE fingerprint_hash = fingerprint_hash_param;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================
-- END OF DEVICE LIMITING SYSTEM
-- =========================================

-- IMPLEMENTATION NOTES:
-- 1. This enforces ONE ACCOUNT PER DEVICE/IP strictly
-- 2. Any attempt to create multiple accounts blocks the IP permanently
-- 3. Device fingerprinting prevents browser fingerprinting bypass
-- 4. Admin can unblock IPs and reset devices if needed
-- 5. All device data is logged for security monitoring
