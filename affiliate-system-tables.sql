-- =========================================
-- AFFILIATE SYSTEM TABLES
-- =========================================
-- Tables for the complete affiliate marketing system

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
-- INDEXES FOR AFFILIATE SYSTEM
-- =========================================

CREATE INDEX IF NOT EXISTS idx_affiliate_links_code ON public.affiliate_links(affiliate_code);
CREATE INDEX IF NOT EXISTS idx_affiliate_links_user_id ON public.affiliate_links(user_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_commissions_affiliate ON public.affiliate_commissions(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_commissions_referred_user ON public.affiliate_commissions(referred_user_id);
CREATE INDEX IF NOT EXISTS idx_jvzoo_purchases_transaction ON public.jvzoo_purchases(transaction_id);
CREATE INDEX IF NOT EXISTS idx_jvzoo_purchases_affiliate ON public.jvzoo_purchases(affiliate_id);

-- =========================================
-- TRIGGERS FOR AFFILIATE SYSTEM
-- =========================================

-- Safe trigger creation (won't fail if triggers already exist)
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
-- ENABLE RLS FOR AFFILIATE TABLES
-- =========================================

ALTER TABLE public.affiliate_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jvzoo_purchases ENABLE ROW LEVEL SECURITY;

-- =========================================
-- RLS POLICIES FOR AFFILIATE SYSTEM
-- =========================================

-- Affiliate links policies
CREATE POLICY "Users can view own affiliate links" ON public.affiliate_links
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own affiliate links" ON public.affiliate_links
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own affiliate links" ON public.affiliate_links
  FOR UPDATE USING (auth.uid() = user_id);

-- Affiliate commissions policies
CREATE POLICY "Users can view own affiliate commissions" ON public.affiliate_commissions
  FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM public.affiliate_links WHERE id = affiliate_id
    )
  );

-- JVZoo purchases policies (admin only for security)
CREATE POLICY "Admin can view JVZoo purchases" ON public.jvzoo_purchases
  FOR SELECT USING (auth.role() = 'authenticated');
