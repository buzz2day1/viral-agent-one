# 🚀 Viral Agent One - Production Deployment Guide

## Secure API Key Management Setup

This guide explains how to securely deploy Viral Agent One with encrypted API key storage.

## 📋 Prerequisites

- Supabase project set up
- Main database schema deployed (`supabase-master-schema.sql`)
- API keys from providers (OpenAI, ElevenLabs, Pexels, Ayrshare)
- Strong encryption key generated

## 🔐 Step 1: Database Setup

### 1.1 Enable pgcrypto Extension
```sql
-- Run in Supabase SQL Editor
CREATE EXTENSION IF NOT EXISTS pgcrypto;
```

### 1.2 Deploy Secure API Key Functions
```sql
-- Run the entire secure-api-keys.sql file in Supabase SQL Editor
-- This creates encryption/decryption functions and secure policies
```

### 1.3 Generate Encryption Key
```bash
# Generate a strong 32-character encryption key
openssl rand -base64 32
# Example output: "your-secure-32-char-key-here"
```

## 🔑 Step 2: Environment Configuration

### 2.1 Production .env Setup
```bash
# Copy from .env.example
cp .env.example .env

# Edit .env with your values
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
DB_ENCRYPTION_KEY=your-32-char-encryption-key
```

### 2.2 Store API Keys Securely
```sql
-- Run in Supabase SQL Editor (replace with your actual keys)
DO $$
DECLARE
  openai_key TEXT := 'your-actual-openai-key';
  elevenlabs_key TEXT := 'your-actual-elevenlabs-key';
  pexels_key TEXT := 'your-actual-pexels-key';
  ayrshare_key TEXT := 'your-actual-ayrshare-key';
BEGIN
  -- Store system API keys securely
  PERFORM public.secure_store_system_api_key('openai', openai_key, 1000);
  PERFORM public.secure_store_system_api_key('elevenlabs', elevenlabs_key, 500);
  PERFORM public.secure_store_system_api_key('pexels', pexels_key, 2000);
  PERFORM public.secure_store_system_api_key('ayrshare', ayrshare_key, 1000);

  RAISE NOTICE 'System API keys stored securely';
END $$;
```

## 🛡️ Step 3: Security Verification

### 3.1 Test API Key Retrieval
```sql
-- Test that keys are properly encrypted/decrypted
SELECT public.get_api_key(auth.uid(), 'openai') IS NOT NULL as openai_available;
SELECT public.get_api_key(auth.uid(), 'elevenlabs') IS NOT NULL as elevenlabs_available;
```

### 3.2 Verify Encryption
```sql
-- Check that keys are encrypted in database
SELECT provider, LEFT(api_key, 20) || '...' as encrypted_preview
FROM public.system_api_keys;
-- Should show base64 encrypted strings, not plain text
```

### 3.3 Test RLS Policies
```sql
-- Verify Row Level Security is working
-- Try to access another user's keys (should fail)
SELECT * FROM public.user_api_keys WHERE user_id != auth.uid();
-- Should return no results
```

## 📊 Step 4: Monitoring Setup

### 4.1 API Usage Monitoring
```sql
-- Check API usage statistics
SELECT * FROM public.get_api_usage_stats();

-- Create daily usage reset (run this daily)
SELECT public.daily_api_maintenance();
```

### 4.2 Set Up Alerts
- Monitor for high API usage
- Alert on failed API calls
- Track credit consumption

## 🚀 Step 5: Deployment

### 5.1 Environment Variables
```bash
# Set production environment variables
DB_ENCRYPTION_KEY=your-production-encryption-key
NODE_ENV=production
VITE_SUPABASE_URL=https://your-prod-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-prod-anon-key
```

### 5.2 Build and Deploy
```bash
# Build for production
npm run build

# Deploy to your hosting platform (Vercel, Netlify, etc.)
# Make sure .env is NOT included in deployment
```

### 5.3 Post-Deployment Checks
```bash
# Test API connectivity
curl -X POST https://your-app.com/api/test-apis

# Verify database connection
# Check that all features work with encrypted keys
```

## 🔄 Step 6: Key Rotation

### 6.1 Rotate Encryption Keys
```sql
-- When rotating encryption keys:
-- 1. Generate new encryption key
-- 2. Update DB_ENCRYPTION_KEY environment variable
-- 3. Re-encrypt all existing keys with new key
-- 4. Update encryption functions with new key
-- 5. Test thoroughly before deploying
```

### 6.2 Rotate API Keys
```sql
-- Update API keys securely
SELECT public.secure_store_system_api_key('openai', 'new-openai-key', 1000);
```

## 🆘 Troubleshooting

### Issue: API Keys Not Working
```sql
-- Check if keys exist and are active
SELECT provider, is_active, current_usage, daily_limit
FROM public.system_api_keys;

-- Test key retrieval
SELECT public.get_api_key(auth.uid(), 'openai') IS NOT NULL;
```

### Issue: Encryption Errors
```sql
-- Verify pgcrypto extension
SELECT * FROM pg_extension WHERE extname = 'pgcrypto';

-- Test encryption functions
SELECT public.encrypt_api_key('test-key');
SELECT public.decrypt_api_key(public.encrypt_api_key('test-key'));
```

### Issue: Permission Denied
```sql
-- Check RLS policies
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE tablename IN ('user_api_keys', 'system_api_keys');
```

## 🔒 Security Best Practices

### 1. Key Management
- Use different encryption keys for staging/production
- Rotate keys every 90 days
- Store encryption keys in secure key management service (AWS KMS, etc.)

### 2. Access Control
- Implement proper authentication
- Use RLS policies strictly
- Audit all API key access

### 3. Monitoring
- Log all API key usage
- Monitor for unusual patterns
- Set up alerts for security events

### 4. Backup Security
- Encrypt database backups
- Test restore procedures
- Secure backup storage

## 📞 Support

For deployment issues:
1. Check Supabase logs
2. Verify environment variables
3. Test API connectivity
4. Review security policies

## ✅ Deployment Checklist

- [ ] pgcrypto extension enabled
- [ ] secure-api-keys.sql deployed
- [ ] Encryption key generated and set
- [ ] API keys stored securely in database
- [ ] RLS policies verified
- [ ] Environment variables configured
- [ ] Application deployed
- [ ] API connectivity tested
- [ ] Monitoring set up
- [ ] Backup procedures tested

---

**🔐 Remember: API keys are now encrypted and secure. Never expose them in environment variables or logs!**
