# Affiliate System Documentation

## Overview

The Viral Agent One affiliate system is a comprehensive referral marketing platform that allows users to earn 30% commission on every sale they refer. The system is built with security, scalability, and ease of use in mind.

## Features

- ✅ **30% Commission Rate** - Highest in the industry
- ✅ **Real-time Tracking** - Automatic referral processing
- ✅ **Secure Authentication** - Only logged-in users can access affiliate features
- ✅ **Unique Affiliate Codes** - Auto-generated 8-character codes
- ✅ **JVZoo Integration** - Supports external affiliate networks
- ✅ **Commission Dashboard** - Real-time earnings and statistics
- ✅ **Mobile Responsive** - Works on all devices
- ✅ **Row Level Security** - Database-level security

## Database Schema

### Tables

#### `affiliate_links`
- **Purpose**: Stores user affiliate codes and statistics
- **Key Fields**:
  - `affiliate_code`: Unique 8-character code
  - `commission_rate`: Percentage (default 30%)
  - `total_clicks`: Click tracking
  - `total_sales`: Number of referrals
  - `total_earnings`: Total commission earned

#### `affiliate_commissions`
- **Purpose**: Records individual commission payments
- **Key Fields**:
  - `affiliate_id`: Reference to affiliate
  - `amount`: Commission amount
  - `status`: pending/paid/cancelled
  - `description`: Transaction details

#### `jvzoo_purchases`
- **Purpose**: External affiliate network tracking
- **Key Fields**:
  - `transaction_id`: External transaction ID
  - `affiliate_id`: Associated affiliate
  - `amount`: Purchase amount

## Core Functions

### `create_affiliate_link(user_uuid UUID)`
- **Purpose**: Creates a new affiliate link for a user
- **Returns**: Affiliate code (string)
- **Usage**: Automatically called when user accesses affiliate page

### `process_jvzoo_purchase(...)`
- **Purpose**: Processes external affiliate purchases
- **Parameters**: Transaction details, affiliate code, amount
- **Returns**: Success boolean

### `get_affiliate_stats(user_uuid UUID)`
- **Purpose**: Gets comprehensive affiliate statistics
- **Returns**: JSON object with earnings, referrals, conversion rate

### `track_affiliate_click(code TEXT)`
- **Purpose**: Tracks clicks on affiliate links
- **Returns**: Success boolean

## Setup Instructions

### 1. Database Setup

Run the SQL files in this order:

```sql
-- 1. Create tables and indexes
\i affiliate-system-tables.sql

-- 2. Create functions
\i affiliate-system-functions.sql

-- 3. Setup views and sample data
\i affiliate-system-setup.sql
```

### 2. Frontend Integration

The affiliate system is already integrated into the React frontend:

- **Route**: `/affiliate` - Protected affiliate dashboard
- **Referral Route**: `/ref/{code}` - Referral link handling
- **Authentication**: Required for affiliate access
- **Real-time Data**: Fetches live data from database

### 3. Testing the System

#### Manual Testing Steps:

1. **Create Account**: Sign up for a new account
2. **Access Affiliate Page**: Navigate to `/affiliate`
3. **Generate Link**: System creates unique affiliate code
4. **Test Referral Flow**:
   ```bash
   # Test referral link
   https://yourdomain.com/ref/YOUR_CODE_HERE

   # Should redirect to home page with referral tracking
   ```
5. **Verify Commission**: Check affiliate dashboard for stats

#### Sample Data Insertion:

```sql
-- Insert test affiliate data
INSERT INTO public.affiliate_links (
  user_id, affiliate_code, commission_rate,
  total_clicks, total_sales, total_earnings
) VALUES (
  'your-user-uuid'::UUID,
  'TEST2024',
  30.00,
  25,
  3,
  269.10
);
```

## API Integration

### JVZoo Webhook Integration

For external affiliate network integration:

```sql
-- Process JVZoo purchase
SELECT process_jvzoo_purchase(
  'TXN123456',      -- transaction_id
  'AFFILIATE_CODE', -- affiliate_code
  'PRODUCT_1',      -- product_id
  89.00,           -- amount
  'buyer@email.com', -- purchaser_email
  'John Doe',      -- purchaser_name
  '{}'             -- raw_json
);
```

### Manual Commission Creation

```sql
-- Create manual commission
SELECT create_manual_commission(
  'AFFILIATE_CODE',
  50.00,
  'Manual bonus commission'
);
```

## Monitoring & Analytics

### Key Views

#### `affiliate_dashboard`
- Complete affiliate overview
- Earnings, clicks, conversion rates

#### `pending_commissions`
- Unpaid commission queue
- Payment processing status

#### `monthly_commission_summary`
- Monthly performance metrics
- Trend analysis

### Maintenance Functions

#### `cleanup_inactive_affiliates()`
- Removes affiliates with no activity for 1+ year
- Returns number of cleaned up affiliates

#### `recalculate_affiliate_earnings()`
- Recalculates earnings for data integrity
- Useful after manual adjustments

## Security Features

### Row Level Security (RLS)
- Users can only see their own affiliate data
- Commission data protected by affiliate relationship
- Database-level access control

### Input Validation
- Affiliate codes validated before processing
- Amount limits and format checking
- SQL injection prevention with parameterized queries

### Authentication Required
- All affiliate functions require valid user session
- Automatic redirect to login for unauthenticated users

## Troubleshooting

### Common Issues

#### 1. Affiliate Code Not Generated
```sql
-- Check if function exists
SELECT proname FROM pg_proc WHERE proname = 'create_affiliate_link';

-- Manual creation
SELECT create_affiliate_link('user-uuid-here'::UUID);
```

#### 2. Commissions Not Tracking
```sql
-- Check RLS policies
SELECT * FROM pg_policies WHERE tablename = 'affiliate_commissions';

-- Verify affiliate link exists
SELECT * FROM affiliate_links WHERE user_id = 'user-uuid';
```

#### 3. Referral Links Not Working
```sql
-- Check route exists in React app
-- Verify useReferral hook is imported in App.tsx
-- Check browser console for errors
```

### Debug Queries

```sql
-- Get all affiliate data for user
SELECT * FROM get_affiliate_stats('user-uuid'::UUID);

-- Check recent commissions
SELECT * FROM affiliate_commissions
WHERE created_at > NOW() - INTERVAL '7 days'
ORDER BY created_at DESC;

-- View affiliate performance
SELECT * FROM affiliate_dashboard LIMIT 10;
```

## Performance Optimization

### Indexes
- Affiliate codes indexed for fast lookups
- User IDs indexed for dashboard queries
- Date ranges indexed for analytics

### Query Optimization
- Use views for complex queries
- Limit result sets for large datasets
- Cache frequently accessed data

### Database Maintenance
```sql
-- Regular cleanup
SELECT cleanup_inactive_affiliates();

-- Monthly recalculation
SELECT recalculate_affiliate_earnings();
```

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review database logs for errors
3. Verify all SQL files have been executed
4. Test with sample data first

## Future Enhancements

- Email notifications for commissions
- Multi-level affiliate program
- Advanced analytics dashboard
- Automated payout processing
- Referral tier bonuses
