-- =========================================
-- AFFILIATE SYSTEM FUNCTIONS
-- =========================================
-- Core functions for affiliate marketing system

-- Function to generate affiliate code (safe creation)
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
