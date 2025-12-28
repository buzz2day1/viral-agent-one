-- =========================================
-- FIX AVATAR COLUMN ISSUE
-- =========================================
-- Add avatar_url column to users table before creating avatar cleanup trigger
-- Run this FIRST, then run settings-storage-setup.sql

-- =========================================
-- ADD AVATAR_URL COLUMN TO USERS TABLE
-- =========================================

-- Add avatar_url column to users table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'users'
    AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE public.users ADD COLUMN avatar_url TEXT;
    RAISE NOTICE 'Added avatar_url column to users table';
  ELSE
    RAISE NOTICE 'avatar_url column already exists in users table';
  END IF;
END $$;

-- =========================================
-- END OF FIX
-- =========================================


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
  -- Only run if avatar_url column exists in both OLD and NEW
  IF TG_OP = 'UPDATE' AND OLD.avatar_url IS NOT NULL AND OLD.avatar_url != NEW.avatar_url THEN
    -- Extract the file path from the public URL
    -- This assumes the URL format is like: https://[project].supabase.co/storage/v1/object/public/avatars/[user_id]/avatar-[timestamp].[ext]
    old_avatar_path := substring(OLD.avatar_url from 'avatars/(.*)');

    -- Delete the old file if path was extracted
    IF old_avatar_path IS NOT NULL AND old_avatar_path != '' THEN
      DELETE FROM storage.objects
      WHERE bucket_id = 'avatars' AND name = old_avatar_path;
    END IF;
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
