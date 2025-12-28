-- Fix Admin Panel Access
-- Run this SQL in your Supabase SQL Editor to fix admin access issues

-- First, check if admin_users table exists and create it if not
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

-- Enable RLS on admin_users table
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for admin_users (drop existing ones first)
DROP POLICY IF EXISTS "Admin users can view admin list" ON public.admin_users;
DROP POLICY IF EXISTS "Admin users can manage admin access" ON public.admin_users;

CREATE POLICY "Admin users can view admin list" ON public.admin_users
  FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users WHERE is_active = true
    )
  );

CREATE POLICY "Admin users can manage admin access" ON public.admin_users
  FOR ALL USING (
    auth.uid() IN (
      SELECT user_id FROM public.admin_users WHERE is_active = true
    )
  );

-- Fix the is_admin_user function to use the admin_users table properly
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

-- Grant admin access to specific emails (update these with your actual emails)
-- Replace 'your-admin-email@example.com' with the email you want to have admin access

-- For selfashad@gmail.com (current hardcoded admin)
INSERT INTO public.admin_users (user_id, email, role)
SELECT id, email, 'super_admin'
FROM public.users
WHERE email = 'selfashad@gmail.com'
ON CONFLICT (user_id) DO NOTHING;

-- Add additional admin emails here if needed
-- Example: Replace with your actual admin email
-- INSERT INTO public.admin_users (user_id, email, role)
-- SELECT id, email, 'admin'
-- FROM public.users
-- WHERE email = 'your-admin-email@example.com'
-- ON CONFLICT (user_id) DO NOTHING;

-- Alternative: If you want to use hardcoded emails instead of the table system,
-- uncomment and modify the function below:

-- CREATE OR REPLACE FUNCTION public.is_admin_user(user_email TEXT)
-- RETURNS BOOLEAN AS $$
-- BEGIN
--   -- Allow specific emails as admin
--   RETURN user_email IN ('selfashad@gmail.com', 'your-other-admin@example.com');
-- END;
-- $$ LANGUAGE plpgsql SECURITY DEFINER;

-- Verify the admin setup by running this query:
-- SELECT email, role, is_active FROM public.admin_users WHERE is_active = true;
