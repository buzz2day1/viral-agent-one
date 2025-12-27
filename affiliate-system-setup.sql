-- =========================================
-- AFFILIATE SYSTEM SETUP & SAMPLE DATA
-- =========================================
-- Setup scripts and sample data for affiliate system

-- =========================================
-- SAMPLE AFFILIATE DATA (FOR TESTING)
-- =========================================

-- Insert sample affiliate data for testing
-- Note: Replace with real user IDs when testing

DO $$
DECLARE
  sample_user_id UUID;
BEGIN
  -- Get a sample user ID (this would be a real user in production)
  -- For testing, you can use an existing user's ID

  -- Sample affiliate links (uncomment and modify for testing)
  /*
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
  );
  */

  -- Sample affiliate commissions (uncomment and modify for testing)
  /*
  INSERT INTO public.affiliate_commissions (
    affiliate_id, referred_user_id, amount, status, description
  ) VALUES
  (
    (SELECT id FROM public.affiliate_links WHERE affiliate_code = 'DEMO2024'),
    'referred-user-uuid-here'::UUID,
    89.70,
    'paid',
    'Commission for Viral Agent One Unlimited plan'
  );
  */

  RAISE NOTICE 'Sample affiliate data setup completed. Uncomment and modify the INSERT statements above for testing.';
END $$;

-- =========================================
-- AFFILIATE SYSTEM QUERIES FOR MONITORING
-- =========================================

-- Query to get all active affiliates (safe creation)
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

-- Query to get pending commissions (safe creation)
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

-- Query to get commission summary by month (safe creation)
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
-- AFFILIATE SYSTEM MAINTENANCE FUNCTIONS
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

-- Function to get affiliate performance metrics
CREATE OR REPLACE FUNCTION public.get_affiliate_performance_metrics(
  start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW() - INTERVAL '30 days',
  end_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
)
RETURNS TABLE (
  affiliate_code TEXT,
  user_email TEXT,
  clicks INTEGER,
  sales INTEGER,
  earnings DECIMAL,
  conversion_rate DECIMAL,
  average_order_value DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    al.affiliate_code,
    u.email as user_email,
    al.total_clicks as clicks,
    al.total_sales as sales,
    al.total_earnings as earnings,
    CASE
      WHEN al.total_clicks > 0 THEN ROUND((al.total_sales::DECIMAL / al.total_clicks::DECIMAL) * 100, 2)
      ELSE 0
    END as conversion_rate,
    CASE
      WHEN al.total_sales > 0 THEN ROUND(al.total_earnings / al.total_sales, 2)
      ELSE 0
    END as average_order_value
  FROM public.affiliate_links al
  JOIN public.users u ON al.user_id = u.id
  WHERE al.is_active = true
    AND al.created_at <= end_date
  ORDER BY al.total_earnings DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================
-- AFFILIATE SYSTEM NOTIFICATIONS (OPTIONAL)
-- =========================================

-- Function to send commission notification (placeholder)
CREATE OR REPLACE FUNCTION public.notify_affiliate_commission(
  affiliate_user_id UUID,
  commission_amount DECIMAL,
  description TEXT
) RETURNS VOID AS $$
BEGIN
  -- This is a placeholder for notification logic
  -- In production, you might integrate with email service, push notifications, etc.

  -- Log the notification attempt
  INSERT INTO public.affiliate_commissions (
    affiliate_id, amount, description, status
  ) VALUES (
    (SELECT id FROM public.affiliate_links WHERE user_id = affiliate_user_id),
    commission_amount,
    'Notification sent: ' || description,
    'paid'
  );

  RAISE NOTICE 'Commission notification sent to user % for amount %', affiliate_user_id, commission_amount;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =========================================
-- SETUP COMPLETE
-- =========================================

-- Grant necessary permissions (if needed)
-- GRANT USAGE ON SCHEMA public TO authenticated;
-- GRANT SELECT, INSERT, UPDATE ON public.affiliate_links TO authenticated;
-- GRANT SELECT ON public.affiliate_commissions TO authenticated;

-- Note: RLS policies should handle the rest of the permissions

DO $$
BEGIN
  RAISE NOTICE 'Affiliate system setup completed successfully!';
  RAISE NOTICE 'Available functions:';
  RAISE NOTICE '  - create_affiliate_link(user_uuid)';
  RAISE NOTICE '  - process_jvzoo_purchase(...)';
  RAISE NOTICE '  - get_affiliate_stats(user_uuid)';
  RAISE NOTICE '  - track_affiliate_click(code)';
  RAISE NOTICE '  - get_top_affiliates(limit)';
  RAISE NOTICE 'Available views:';
  RAISE NOTICE '  - affiliate_dashboard';
  RAISE NOTICE '  - pending_commissions';
  RAISE NOTICE '  - monthly_commission_summary';
END $$;
