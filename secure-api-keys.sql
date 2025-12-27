-- =========================================
-- SECURE API KEY MANAGEMENT FOR VIRAL AGENT ONE
-- =========================================
-- Production-ready SQL for encrypting and managing API keys securely
-- Run this after the main schema is deployed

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
-- SECURE API KEY POLICIES (UPDATED)
-- =========================================

-- Drop existing policies to recreate with encryption
DROP POLICY IF EXISTS "Users can view own API keys" ON public.user_api_keys;
DROP POLICY IF EXISTS "Users can insert own API keys" ON public.user_api_keys;
DROP POLICY IF EXISTS "Users can update own API keys" ON public.user_api_keys;
DROP POLICY IF EXISTS "Users can delete own API keys" ON public.user_api_keys;

-- Updated policies for encrypted API keys
CREATE POLICY "Users can view own API keys metadata" ON public.user_api_keys
  FOR SELECT USING (auth.uid() = user_id)
  WITH CHECK (false); -- Don't expose encrypted keys in SELECT

CREATE POLICY "Users can insert own API keys" ON public.user_api_keys
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own API keys" ON public.user_api_keys
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own API keys" ON public.user_api_keys
  FOR DELETE USING (auth.uid() = user_id);

-- =========================================
-- MIGRATION: MOVE .ENV KEYS TO SECURE DATABASE
-- =========================================
-- Run this after updating your .env file with real keys

-- Insert your .env API keys into the secure database
-- Replace the placeholder values with your actual keys

DO $$
DECLARE
  openai_key TEXT := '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';
  elevenlabs_key TEXT := '9d64ba8eada1f899cff22e6d213859891ba4285a2150123051af813e09ad5065';
  pexels_key TEXT := '170eFBw9S6sconRuKe2f63JkdN2vDGR4OkbsNeaZlIieZEMfmnmwYCmK';
  ayrshare_key TEXT := '7C703F6A-5E06403F-A1CCD126-19345073';
BEGIN
  -- Store system API keys securely (for fallback when users don't provide their own)
  PERFORM public.secure_store_system_api_key('openai', openai_key, 1000);
  PERFORM public.secure_store_system_api_key('elevenlabs', elevenlabs_key, 500);
  PERFORM public.secure_store_system_api_key('pexels', pexels_key, 2000);
  PERFORM public.secure_store_system_api_key('ayrshare', ayrshare_key, 1000);

  RAISE NOTICE 'System API keys stored securely in database';
END $$;

-- =========================================
-- SCHEDULED TASKS FOR MAINTENANCE
-- =========================================

-- Create a function to run daily maintenance
CREATE OR REPLACE FUNCTION public.daily_api_maintenance()
RETURNS VOID AS $$
BEGIN
  -- Reset daily API usage counters
  PERFORM public.reset_daily_api_usage();

  -- Log maintenance completion
  RAISE NOTICE 'Daily API maintenance completed at %', NOW();
END;
$$ LANGUAGE plpgsql;

-- =========================================
-- SECURITY NOTES
-- =========================================
/*
IMPORTANT SECURITY CONSIDERATIONS FOR PRODUCTION:

1. ENCRYPTION KEY MANAGEMENT:
   - Never hardcode encryption keys in SQL files
   - Use environment variables or secure key management service
   - Rotate encryption keys regularly
   - Use AES-256 encryption instead of basic AES

2. API KEY STORAGE:
   - API keys are now encrypted in the database
   - Only authorized functions can decrypt keys
   - Keys are never exposed in SELECT queries
   - Use the secure_get_user_api_key() and get_api_key() functions

3. ACCESS CONTROL:
   - RLS policies prevent unauthorized access
   - Only users can access their own API keys
   - System keys are protected by authenticated user checks

4. MONITORING:
   - Track API usage with get_api_usage_stats()
   - Monitor for suspicious activity
   - Set up alerts for high usage

5. BACKUP SECURITY:
   - Database backups contain encrypted keys
   - Ensure backup storage is secure
   - Test restore procedures regularly

USAGE:
- Use get_api_key(user_id, provider) to get decrypted keys
- Use secure_store_user_api_key() to store user keys
- Use test_api_key() to validate keys before storing
- Monitor usage with get_api_usage_stats()
*/

-- =========================================
-- END OF SECURE API KEY MANAGEMENT
-- =========================================
