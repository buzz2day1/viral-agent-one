-- Affiliate Resources Management Schema
-- Run this SQL in Supabase to add affiliate resources functionality

-- =========================================
-- AFFILIATE RESOURCES TABLES
-- =========================================

-- Affiliate resources table (for downloadable content)
CREATE TABLE IF NOT EXISTS public.affiliate_resources (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('banner_pack', 'email_swipe', 'social_media_kit')),
  title TEXT NOT NULL,
  description TEXT,
  file_url TEXT NOT NULL, -- Supabase storage URL
  file_name TEXT NOT NULL,
  file_size INTEGER, -- in bytes
  file_type TEXT, -- MIME type
  download_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);


-- Resource downloads tracking table
CREATE TABLE IF NOT EXISTS public.affiliate_resource_downloads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  resource_id UUID REFERENCES public.affiliate_resources(id) ON DELETE CASCADE NOT NULL,
  affiliate_id UUID REFERENCES public.affiliate_links(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  ip_address INET,
  user_agent TEXT,
  downloaded_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- =========================================
-- INDEXES FOR PERFORMANCE
-- =========================================

CREATE INDEX IF NOT EXISTS idx_affiliate_resources_type ON public.affiliate_resources(resource_type);
CREATE INDEX IF NOT EXISTS idx_affiliate_resources_active ON public.affiliate_resources(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_affiliate_resources_sort ON public.affiliate_resources(sort_order);
CREATE INDEX IF NOT EXISTS idx_resource_downloads_resource ON public.affiliate_resource_downloads(resource_id);
CREATE INDEX IF NOT EXISTS idx_resource_downloads_affiliate ON public.affiliate_resource_downloads(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_resource_downloads_downloaded_at ON public.affiliate_resource_downloads(downloaded_at DESC);

-- =========================================
-- RLS POLICIES
-- =========================================

-- Enable RLS
ALTER TABLE public.affiliate_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_resource_downloads ENABLE ROW LEVEL SECURITY;

-- Affiliate resources policies (admin can manage, authenticated users can read)
CREATE POLICY "Admin can manage affiliate resources" ON public.affiliate_resources
  FOR ALL USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users WHERE is_active = true
    )
  );

CREATE POLICY "Authenticated users can view active resources" ON public.affiliate_resources
  FOR SELECT USING (auth.role() = 'authenticated' AND is_active = true);

-- Resource downloads policies
CREATE POLICY "Authenticated users can track downloads" ON public.affiliate_resource_downloads
  FOR ALL USING (auth.role() = 'authenticated');

-- =========================================
-- FUNCTIONS
-- =========================================

-- Function to get resources by type
CREATE OR REPLACE FUNCTION public.get_affiliate_resources(resource_type_param TEXT DEFAULT NULL)
RETURNS TABLE (
  id UUID,
  resource_type TEXT,
  title TEXT,
  description TEXT,
  file_url TEXT,
  file_name TEXT,
  file_size INTEGER,
  file_type TEXT,
  download_count INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ar.id,
    ar.resource_type,
    ar.title,
    ar.description,
    ar.file_url,
    ar.file_name,
    ar.file_size,
    ar.file_type,
    ar.download_count
  FROM public.affiliate_resources ar
  WHERE ar.is_active = true
    AND (resource_type_param IS NULL OR ar.resource_type = resource_type_param)
  ORDER BY ar.sort_order, ar.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to track resource download
CREATE OR REPLACE FUNCTION public.track_resource_download(
  resource_id_param UUID,
  affiliate_code_param TEXT DEFAULT NULL
) RETURNS BOOLEAN AS $$
DECLARE
  affiliate_uuid UUID;
BEGIN
  -- Find affiliate if code provided
  IF affiliate_code_param IS NOT NULL THEN
    SELECT id INTO affiliate_uuid
    FROM public.affiliate_links
    WHERE affiliate_code = affiliate_code_param AND is_active = true;
  END IF;

  -- Insert download record
  INSERT INTO public.affiliate_resource_downloads (
    resource_id,
    affiliate_id,
    user_id,
    ip_address,
    user_agent
  ) VALUES (
    resource_id_param,
    affiliate_uuid,
    auth.uid(),
    inet_client_addr(),
    current_setting('request.headers', true)::json->>'user-agent'
  );

  -- Update download count
  UPDATE public.affiliate_resources
  SET download_count = download_count + 1
  WHERE id = resource_id_param;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get resource download stats
CREATE OR REPLACE FUNCTION public.get_resource_download_stats()
RETURNS TABLE (
  resource_type TEXT,
  total_resources INTEGER,
  total_downloads INTEGER,
  avg_downloads_per_resource DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ar.resource_type,
    COUNT(ar.id) as total_resources,
    COALESCE(SUM(ar.download_count), 0) as total_downloads,
    CASE
      WHEN COUNT(ar.id) > 0 THEN ROUND(COALESCE(SUM(ar.download_count), 0)::DECIMAL / COUNT(ar.id), 2)
      ELSE 0
    END as avg_downloads_per_resource
  FROM public.affiliate_resources ar
  WHERE ar.is_active = true
  GROUP BY ar.resource_type
  ORDER BY ar.resource_type;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create sample affiliate resources (for development)
CREATE OR REPLACE FUNCTION public.create_sample_affiliate_resources()
RETURNS VOID AS $$
BEGIN
  -- Insert sample banner pack resources
  INSERT INTO public.affiliate_resources (
    resource_type, title, description, file_url, file_name, file_size, file_type, sort_order
  ) VALUES
  ('banner_pack', 'Viral Agent One - Main Banner (728x90)', 'High-converting banner for affiliate promotions', '/resources/banners/main-banner-728x90.jpg', 'main-banner-728x90.jpg', 45632, 'image/jpeg', 1),
  ('banner_pack', 'Viral Agent One - Sidebar Banner (300x250)', 'Perfect for blog sidebars and affiliate sites', '/resources/banners/sidebar-300x250.jpg', 'sidebar-300x250.jpg', 38765, 'image/jpeg', 2),
  ('banner_pack', 'Viral Agent One - Mobile Banner (320x50)', 'Mobile-optimized banner for responsive sites', '/resources/banners/mobile-320x50.jpg', 'mobile-320x50.jpg', 23456, 'image/jpeg', 3);

  -- Insert sample email swipe resources
  INSERT INTO public.affiliate_resources (
    resource_type, title, description, file_url, file_name, file_size, file_type, sort_order
  ) VALUES
  ('email_swipe', 'Cold Outreach Email Template', 'Proven email template for cold affiliate outreach', '/resources/emails/cold-outreach-template.txt', 'cold-outreach-template.txt', 3456, 'text/plain', 1),
  ('email_swipe', 'Follow-up Email Sequence', '3-part follow-up sequence for affiliate prospects', '/resources/emails/followup-sequence.txt', 'followup-sequence.txt', 5678, 'text/plain', 2),
  ('email_swipe', 'JV Partnership Pitch', 'Email template for JV partnership proposals', '/resources/emails/jv-partnership-pitch.txt', 'jv-partnership-pitch.txt', 4321, 'text/plain', 3),
  ('email_swipe', 'Affiliate Recruitment Email', 'Template for recruiting new affiliates', '/resources/emails/affiliate-recruitment.txt', 'affiliate-recruitment.txt', 2987, 'text/plain', 4),
  ('email_swipe', 'Testimonial Request Email', 'Email to request testimonials from affiliates', '/resources/emails/testimonial-request.txt', 'testimonial-request.txt', 2345, 'text/plain', 5);

  -- Insert sample social media kit resources
  INSERT INTO public.affiliate_resources (
    resource_type, title, description, file_url, file_name, file_size, file_type, sort_order
  ) VALUES
  ('social_media_kit', 'TikTok Viral Hook Scripts', '10 proven viral hook scripts for TikTok', '/resources/social/tiktok-hooks.txt', 'tiktok-hooks.txt', 6789, 'text/plain', 1),
  ('social_media_kit', 'Instagram Carousel Templates', 'Ready-to-use Instagram carousel designs', '/resources/social/instagram-carousel-templates.pdf', 'instagram-carousel-templates.pdf', 1234567, 'application/pdf', 2),
  ('social_media_kit', 'Twitter Thread Templates', 'Educational Twitter thread templates', '/resources/social/twitter-threads.txt', 'twitter-threads.txt', 8765, 'text/plain', 3),
  ('social_media_kit', 'YouTube Video Hooks', 'Attention-grabbing YouTube video hooks', '/resources/social/youtube-hooks.txt', 'youtube-hooks.txt', 5432, 'text/plain', 4),
  ('social_media_kit', 'LinkedIn Post Templates', 'Professional LinkedIn post templates', '/resources/social/linkedin-posts.txt', 'linkedin-posts.txt', 7654, 'text/plain', 5),
  ('social_media_kit', 'Facebook Ad Copy Templates', 'High-converting Facebook ad copy', '/resources/social/facebook-ads.txt', 'facebook-ads.txt', 9876, 'text/plain', 6),
  ('social_media_kit', 'Pinterest Pin Templates', 'Eye-catching Pinterest pin designs', '/resources/social/pinterest-pins.pdf', 'pinterest-pins.pdf', 2345678, 'application/pdf', 7),
  ('social_media_kit', 'Story Highlight Templates', 'Instagram story highlight covers', '/resources/social/story-highlights.zip', 'story-highlights.zip', 3456789, 'application/zip', 8);
END;
$$ LANGUAGE plpgsql;

-- =========================================
-- UPDATE JV PAGE DOWNLOAD LINKS
-- =========================================

-- Note: Update the JVPage.tsx download buttons to actually download files
-- and track downloads using the track_resource_download function

-- Example of how to update JVPage.tsx download buttons:
/*
<button
  onClick={async () => {
    // Track download
    await track_resource_download(resource_id);
    // Download file
    window.open(file_url, '_blank');
  }}
  className="btn-glass"
>
  Download
</button>
*/

-- =========================================
-- TRIGGERS
-- =========================================

-- Trigger for updated_at on affiliate_resources
CREATE TRIGGER update_affiliate_resources_updated_at
  BEFORE UPDATE ON public.affiliate_resources
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================
-- USAGE EXAMPLES
-- =========================================

-- Get all active resources
-- SELECT * FROM get_affiliate_resources();

-- Get only banner pack resources
-- SELECT * FROM get_affiliate_resources('banner_pack');

-- Track a download (call this when user downloads)
-- SELECT track_resource_download('resource-uuid-here', 'affiliate-code-here');

-- Get download statistics
-- SELECT * FROM get_resource_download_stats();

-- Create sample resources for development
-- SELECT create_sample_affiliate_resources();
