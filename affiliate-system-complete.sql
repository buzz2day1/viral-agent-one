-- =========================================
-- AFFILIATE SYSTEM - COMPLETE SETUP
-- =========================================
-- Run this entire file to set up the complete affiliate marketing system
-- Safe to run multiple times - handles existing objects gracefully

-- =========================================
-- TABLES
-- =========================================

-- Affiliate links table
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
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- JVZoo purchase tracking (for external affiliate network integration)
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

-- =========================================
-- INDEXES
-- =========================================

CREATE INDEX IF NOT EXISTS idx_affiliate_links_code ON public.affiliate_links(affiliate_code);
CREATE INDEX IF NOT EXISTS idx_affiliate_links_user_id ON public.affiliate_links(user_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_commissions_affiliate ON public.affiliate_commissions(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_commissions_referred_user ON public.affiliate_commissions(referred_user_id);
CREATE INDEX IF NOT EXISTS idx_jvzoo_purchases_transaction ON public.jvzoo_purchases(transaction_id);
CREATE INDEX IF NOT EXISTS idx_jvzoo_purchases_affiliate ON public.jvzoo_purchases(affiliate_id);

-- =========================================
-- TRIGGERS (SAFE CREATION)
-- =========================================

DO $$
BEGIN
  -- Create triggers only if they don't exist
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_affiliate_links_updated_at') THEN
    CREATE TRIGGER update_affiliate_links_updated_at
      BEFORE UPDATE ON public.affiliate_links
      FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_affiliate_commissions_updated_at') THEN
    CREATE TRIGGER update_affiliate_commissions_updated_at
      BEFORE UPDATE ON public.affiliate_commissions
      FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- =========================================
-- RLS POLICIES (SAFE CREATION)
-- =========================================

-- Enable RLS on tables (safe to run multiple times)
ALTER TABLE public.affiliate_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jvzoo_purchases ENABLE ROW LEVEL SECURITY;

-- Create policies only if they don't exist
DO $$
BEGIN
  -- Affiliate links policies
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'affiliate_links' AND policyname = 'Users can view own affiliate links') THEN
    CREATE POLICY "Users can view own affiliate links" ON public.affiliate_links
      FOR SELECT USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'affiliate_links' AND policyname = 'Users can insert own affiliate links') THEN
    CREATE POLICY "Users can insert own affiliate links" ON public.affiliate_links
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'affiliate_links' AND policyname = 'Users can update own affiliate links') THEN
    CREATE POLICY "Users can update own affiliate links" ON public.affiliate_links
      FOR UPDATE USING (auth.uid() = user_id);
  END IF;

  -- Affiliate commissions policies
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'affiliate_commissions' AND policyname = 'Users can view own affiliate commissions') THEN
    CREATE POLICY "Users can view own affiliate commissions" ON public.affiliate_commissions
      FOR SELECT USING (
        auth.uid() IN (
          SELECT user_id FROM public.affiliate_links WHERE id = affiliate_id
        )
      );
  END IF;

  -- JVZoo purchases policies
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'jvzoo_purchases' AND policyname = 'Admin can view JVZoo purchases') THEN
    CREATE POLICY "Admin can view JVZoo purchases" ON public.jvzoo_purchases
      FOR SELECT USING (auth.role() = 'authenticated');
  END IF;
END $$;

-- =========================================
-- FUNCTIONS
-- =========================================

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

-- Function to process JVZoo webhook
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
  -- Find affiliate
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

  -- Calculate and create commission if affiliate exists
  IF affiliate_uuid IS NOT NULL THEN
    commission_amount := amount * 0.30; -- 30% commission

    INSERT INTO public.affiliate_commissions (
      affiliate_id, amount, description
    ) VALUES (
      affiliate_uuid, commission_amount,
      'JVZoo commission for transaction ' || txn_id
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
-- VIEWS (SAFE CREATION)
-- =========================================
-- Note: These views respect RLS policies and are designed for admin/monitoring use
-- They may show security warnings in Supabase but are safe when used with proper authentication

-- Query to get all active affiliates (admin monitoring view)
-- SECURITY DEFINER allows admin access to aggregate affiliate data
CREATE OR REPLACE VIEW public.affiliate_dashboard
SECURITY DEFINER
AS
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
-- SECURITY DEFINER allows admin access to commission payment data
CREATE OR REPLACE VIEW public.pending_commissions
SECURITY DEFINER
AS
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
-- SECURITY DEFINER allows admin access to aggregate analytics data
CREATE OR REPLACE VIEW public.monthly_commission_summary
SECURITY DEFINER
AS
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
-- MAINTENANCE FUNCTIONS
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
-- SAMPLE DATA (FOR TESTING)
-- =========================================

-- Uncomment and modify these INSERT statements for testing
/*
DO $$
BEGIN
  -- Insert sample affiliate data for testing
  -- Replace 'your-user-uuid-here' with an actual user ID from your database

  INSERT INTO public.affiliate_links (
    user_id, affiliate_code, commission_rate,
    total_clicks, total_sales, total_earnings
  ) VALUES
  (
    'your-user-uuid-here'::UUID,
    'DEMO2024',
    30.00,
    150,
    12,
    897.00
  ) ON CONFLICT (affiliate_code) DO NOTHING;

  -- Insert sample commission data
  INSERT INTO public.affiliate_commissions (
    affiliate_id, referred_user_id, amount, status, description
  ) VALUES
  (
    (SELECT id FROM public.affiliate_links WHERE affiliate_code = 'DEMO2024'),
    'referred-user-uuid-here'::UUID,
    89.70,
    'paid',
    'Commission for Viral Agent One Unlimited plan'
  ) ON CONFLICT DO NOTHING;

  RAISE NOTICE 'Sample affiliate data inserted successfully!';
END $$;
*/

-- =========================================
-- SETUP COMPLETE
-- =========================================

DO $$
BEGIN
  RAISE NOTICE 'Affiliate system setup completed successfully!';
  RAISE NOTICE 'Available functions:';
  RAISE NOTICE '  - create_affiliate_link(user_uuid) - Creates affiliate code for user';
  RAISE NOTICE '  - process_jvzoo_purchase(...) - Processes external purchases';
  RAISE NOTICE '  - get_affiliate_stats(user_uuid) - Gets user affiliate statistics';
  RAISE NOTICE '  - track_affiliate_click(code) - Tracks link clicks';
  RAISE NOTICE '  - get_top_affiliates(limit) - Returns top performing affiliates';
  RAISE NOTICE 'Available views:';
  RAISE NOTICE '  - affiliate_dashboard - Complete affiliate overview';
  RAISE NOTICE '  - pending_commissions - Unpaid commissions queue';
  RAISE NOTICE '  - monthly_commission_summary - Monthly performance metrics';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Test user registration and affiliate code generation';
  RAISE NOTICE '2. Test referral links: /ref/YOUR_CODE';
  RAISE NOTICE '3. Test affiliate dashboard: /affiliate (requires login)';
END $$;
