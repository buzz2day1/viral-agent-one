import { supabase } from './supabase';

// =========================================
// SETTINGS API FUNCTIONS
// =========================================

export interface ProfileUpdateData {
  firstName?: string;
  lastName?: string;
  bio?: string;
}

export interface APIKeyUpdateData {
  provider: 'openai' | 'elevenlabs' | 'pexels' | 'ayrshare';
  apiKey: string;
}

export interface NotificationUpdateData {
  type: string;
  email: boolean;
  push: boolean;
}

// =========================================
// PROFILE MANAGEMENT
// =========================================

export const updateUserProfile = async (profileData: ProfileUpdateData) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    // Construct full name
    const fullName = [profileData.firstName, profileData.lastName]
      .filter(Boolean)
      .join(' ') || null;

    const { data, error } = await supabase
      .from('users')
      .update({
        full_name: fullName,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id)
      .select()
      .single();

    if (error) throw error;

    // Log security event
    await supabase
      .from('security_logs')
      .insert({
        user_id: user.id,
        event_type: 'profile_update',
        event_details: {
          updated_fields: ['full_name'],
          timestamp: new Date().toISOString()
        }
      });

    return { success: true, data };
  } catch (error) {
    console.error('Profile update error:', error);
    throw error;
  }
};

export const getUserProfile = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('users')
      .select('full_name, email, created_at, updated_at')
      .eq('id', user.id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Get profile error:', error);
    throw error;
  }
};

// =========================================
// API KEYS MANAGEMENT
// =========================================

export const updateAPIKey = async (keyData: APIKeyUpdateData) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    // First validate API key format
    const isValid = validateAPIKeyFormat(keyData.provider, keyData.apiKey);
    if (!isValid) {
      throw new Error(`Invalid ${keyData.provider} API key format`);
    }

    // Test the API key (optional - for some providers)
    if (keyData.provider === 'openai') {
      const testResult = await testOpenAIKey(keyData.apiKey);
      if (!testResult.valid) {
        throw new Error('API key validation failed. Please check your key.');
      }
    }

    // Store the encrypted key using RPC function
    const { data, error } = await supabase.rpc('secure_store_user_api_key', {
      user_uuid: user.id,
      provider_name: keyData.provider,
      plain_api_key: keyData.apiKey
    });

    if (error) throw error;

    // Log security event
    await supabase
      .from('security_logs')
      .insert({
        user_id: user.id,
        event_type: 'api_key_change',
        event_details: {
          provider: keyData.provider,
          action: 'updated',
          timestamp: new Date().toISOString()
        }
      });

    return { success: true, data };
  } catch (error) {
    console.error('API key update error:', error);
    throw error;
  }
};

export const getUserAPIKeys = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('user_api_keys')
      .select('provider, is_active, last_used, usage_count, created_at, updated_at')
      .eq('user_id', user.id)
      .order('provider');

    if (error) throw error;

    // Get system defaults for missing keys
    const systemKeys = await supabase
      .from('system_api_keys')
      .select('provider, is_active')
      .eq('is_active', true);

    // Merge user keys with system availability
    const allProviders = ['openai', 'elevenlabs', 'pexels', 'ayrshare'];
    const result = allProviders.map(provider => {
      const userKey = data?.find(k => k.provider === provider);
      const systemKey = systemKeys.data?.find(k => k.provider === provider);

      if (userKey) {
        return { ...userKey, status: 'configured' as const };
      } else if (systemKey) {
        return {
          provider,
          is_active: true,
          status: 'system_default' as const,
          last_used: null,
          usage_count: 0,
          created_at: null,
          updated_at: null
        };
      } else {
        return {
          provider,
          is_active: false,
          status: 'not_set' as const,
          last_used: null,
          usage_count: 0,
          created_at: null,
          updated_at: null
        };
      }
    });

    return result;
  } catch (error) {
    console.error('Get API keys error:', error);
    throw error;
  }
};

const validateAPIKeyFormat = (provider: string, apiKey: string): boolean => {
  switch (provider) {
    case 'openai':
      return apiKey.startsWith('sk-') && apiKey.length > 20;
    case 'elevenlabs':
      return apiKey.length === 32; // ElevenLabs keys are 32 chars
    case 'pexels':
      return apiKey.length > 30; // Pexels keys are longer
    case 'ayrshare':
      return apiKey.length > 15; // Ayrshare keys vary
    default:
      return apiKey.length > 10;
  }
};

const testOpenAIKey = async (apiKey: string) => {
  try {
    const response = await fetch('https://api.openai.com/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    return {
      valid: response.ok,
      status: response.status
    };
  } catch (error) {
    return { valid: false, error: error.message };
  }
};

// =========================================
// NOTIFICATION SETTINGS
// =========================================

export const updateNotificationPreference = async (notificationData: NotificationUpdateData) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('user_notifications')
      .upsert({
        user_id: user.id,
        notification_type: notificationData.type,
        email_enabled: notificationData.email,
        push_enabled: notificationData.push,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id,notification_type'
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Notification update error:', error);
    throw error;
  }
};

export const getUserNotifications = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('user_notifications')
      .select('notification_type, email_enabled, push_enabled, updated_at')
      .eq('user_id', user.id)
      .order('notification_type');

    if (error) throw error;

    // Default notifications if none exist
    const defaultNotifications = [
      { type: 'content_generation', email: true, push: false },
      { type: 'lead_discovery', email: true, push: false },
      { type: 'performance_reports', email: false, push: false },
      { type: 'system_maintenance', email: true, push: false },
      { type: 'marketing_tips', email: false, push: false },
      { type: 'security_alerts', email: true, push: false }
    ];

    // Merge with defaults
    const result = defaultNotifications.map(defaultNotif => {
      const userNotif = data?.find(n => n.notification_type === defaultNotif.type);
      return userNotif ? {
        type: userNotif.notification_type,
        email: userNotif.email_enabled,
        push: userNotif.push_enabled
      } : defaultNotif;
    });

    return result;
  } catch (error) {
    console.error('Get notifications error:', error);
    throw error;
  }
};

// =========================================
// AVATAR UPLOAD TO SUPABASE STORAGE
// =========================================

export const uploadAvatar = async (file: File) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    // Validate file type and size
    if (!file.type.startsWith('image/')) {
      throw new Error('Please upload a valid image file');
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      throw new Error('File size must be less than 5MB');
    }

    // Create unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/avatar-${Date.now()}.${fileExt}`;

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) throw error;

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName);

    // Update user profile with avatar URL
    const { error: updateError } = await supabase
      .from('users')
      .update({
        avatar_url: publicUrl,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);

    if (updateError) throw updateError;

    // Log security event
    await supabase
      .from('security_logs')
      .insert({
        user_id: user.id,
        event_type: 'profile_update',
        event_details: {
          updated_fields: ['avatar'],
          timestamp: new Date().toISOString()
        }
      });

    return { success: true, avatarUrl: publicUrl };
  } catch (error) {
    console.error('Avatar upload error:', error);
    throw error;
  }
};

// =========================================
// SETTINGS SUMMARY (FOR DASHBOARD)
// =========================================

export const getUserSettingsSummary = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase.rpc('get_user_settings_summary', {
      user_uuid: user.id
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Get settings summary error:', error);
    throw error;
  }
};
