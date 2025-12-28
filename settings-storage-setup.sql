-- =========================================
-- SUPABASE STORAGE SETUP FOR SETTINGS
-- =========================================
-- Create storage bucket for user avatars
-- Run this in Supabase SQL Editor

-- =========================================
-- STORAGE BUCKET CREATION
-- =========================================

-- Create the avatars bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true);

-- =========================================
-- STORAGE POLICIES
-- =========================================

-- Allow authenticated users to upload their own avatar
CREATE POLICY "Users can upload their own avatar" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
    AND (storage.foldername(name))[2] = 'avatar'
  );

-- Allow users to update their own avatar
CREATE POLICY "Users can update their own avatar" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
    AND (storage.foldername(name))[2] = 'avatar'
  );

-- Allow users to delete their own avatar
CREATE POLICY "Users can delete their own avatar" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
    AND (storage.foldername(name))[2] = 'avatar'
  );

-- Allow public read access to avatars (for displaying profile pictures)
CREATE POLICY "Public read access to avatars" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

-- =========================================
-- AVATAR URL UPDATE FUNCTION
-- =========================================

-- Update the user profile avatar URL (already exists in settings.ts)
-- This is handled by the uploadAvatar function in the frontend

-- =========================================
-- STORAGE OPTIMIZATION
-- =========================================

-- Enable bucket versioning (optional)
-- UPDATE storage.buckets SET versioning = true WHERE id = 'avatars';

-- Set bucket size limit (optional - 50MB per user)
-- This would need to be implemented in the upload function

-- =========================================
-- CLEANUP POLICIES
-- =========================================

-- Function to clean up old avatars when user uploads new one
CREATE OR REPLACE FUNCTION cleanup_old_avatars()
RETURNS TRIGGER AS $$
DECLARE
  old_avatar_path TEXT;
BEGIN
  -- Get the old avatar path before update
  SELECT avatar_url INTO old_avatar_path
  FROM users
  WHERE id = NEW.id;

  -- If there was an old avatar and it's different from the new one
  IF old_avatar_path IS NOT NULL AND old_avatar_path != NEW.avatar_url THEN
    -- Extract the file path from the public URL
    -- This assumes the URL format is like: https://[project].supabase.co/storage/v1/object/public/avatars/[user_id]/avatar-[timestamp].[ext]
    old_avatar_path := substring(old_avatar_path from 'avatars/(.*)');

    -- Delete the old file
    DELETE FROM storage.objects
    WHERE bucket_id = 'avatars' AND name = old_avatar_path;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to cleanup old avatars
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'cleanup_old_avatars_trigger'
  ) THEN
    CREATE TRIGGER cleanup_old_avatars_trigger
      AFTER UPDATE OF avatar_url ON public.users
      FOR EACH ROW
      WHEN (OLD.avatar_url IS NOT NULL AND OLD.avatar_url != NEW.avatar_url)
      EXECUTE FUNCTION cleanup_old_avatars();
  END IF;
END $$;

-- =========================================
-- END OF STORAGE SETUP
-- =========================================
