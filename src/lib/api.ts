import { supabase } from './supabase'

// Trends API
export const trendsApi = {
  // Get all trends for the current user
  getTrends: async (filters?: { platform?: string; category?: string; minScore?: number }) => {
    let query = supabase
      .from('trends')
      .select('*')
      .eq('is_active', true)
      .order('viral_score', { ascending: false })

    if (filters?.platform) {
      query = query.eq('platform', filters.platform)
    }
    if (filters?.category) {
      query = query.eq('category', filters.category)
    }
    if (filters?.minScore) {
      query = query.gte('viral_score', filters.minScore)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  // Get trend by ID
  getTrend: async (id: string) => {
    const { data, error } = await supabase
      .from('trends')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  // Generate mock trends for development
  generateMockTrends: async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    // Call the PostgreSQL function to generate mock trends
    const { error } = await supabase.rpc('generate_mock_trends', {
      user_uuid: user.user.id
    })

    if (error) throw error
    return true
  },

  // Scan trends from external APIs (placeholder)
  scanTrends: async (platforms: string[]) => {
    // Deduct credits for trend scan
    try {
      await creditApi.deductCredits('trend_scan')
    } catch (error) {
      throw new Error('Insufficient credits for trend scan')
    }

    // This would integrate with actual social media APIs
    // For now, we'll just update the last_scanned timestamp
    const updates = platforms.map(platform => ({
      platform,
      last_scanned: new Date().toISOString()
    }))

    // In a real implementation, this would call external APIs
    // For now, we'll simulate by calling the mock generation
    await trendsApi.generateMockTrends()
    return updates
  }
}

// Content API
export const contentApi = {
  // Get all content for the current user
  getContent: async (filters?: { type?: string; trendId?: string; status?: string }) => {
    let query = supabase
      .from('content')
      .select(`
        *,
        trends (
          topic,
          platform,
          viral_score
        )
      `)
      .order('created_at', { ascending: false })

    if (filters?.type) {
      query = query.eq('type', filters.type)
    }
    if (filters?.trendId) {
      query = query.eq('trend_id', filters.trendId)
    }
    if (filters?.status) {
      query = query.eq('status', filters.status)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  // Create new content
  createContent: async (content: {
    trendId?: string
    type: 'script' | 'video' | 'post' | 'article'
    title?: string
    content: string
    scriptData?: Record<string, unknown>
    creditsUsed?: number
  }) => {
    const { data, error } = await supabase
      .from('content')
      .insert({
        trend_id: content.trendId,
        type: content.type,
        title: content.title,
        content: content.content,
        script_data: content.scriptData || {},
        credits_used: content.creditsUsed || 0,
        status: 'draft'
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Update content
  updateContent: async (id: string, updates: Partial<{
    title: string
    content: string
    scriptData: Record<string, unknown>
    status: string
    creditsUsed: number
  }>) => {
    const { data, error } = await supabase
      .from('content')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Delete content
  deleteContent: async (id: string) => {
    const { error } = await supabase
      .from('content')
      .delete()
      .eq('id', id)

    if (error) throw error
    return true
  },

  // Generate script using AI (placeholder)
  generateScript: async (trendId: string, prompt?: string) => {
    // Deduct credits for script generation
    try {
      await creditApi.deductCredits('script_generation', trendId)
    } catch (error) {
      throw new Error('Insufficient credits for script generation')
    }

    // Get trend details
    const trend = await trendsApi.getTrend(trendId)

    // This would call OpenAI API
    // For now, return mock generated script
    const mockScript = {
      title: `Viral Script: ${trend.topic}`,
      content: `Hook: "What if I told you that ${trend.topic} could change everything?"

Intro: "Today we're diving deep into ${trend.topic}. This trend is exploding with a ${trend.viral_score}% viral score!"

Body: "Here's what you need to know:
1. The current state of ${trend.topic}
2. Why it's trending now
3. How you can leverage this trend
4. Actionable tips to get started

Remember, timing is everything in social media!"

CTA: "Like and follow for more viral content. What's your take on ${trend.topic}? Comment below!"`,
      scriptData: {
        duration: '60 seconds',
        hooks: ['Question hook', 'Problem hook', 'Statistic hook'],
        structure: ['Hook', 'Intro', 'Body', 'CTA']
      }
    }

    // Create content record
    return await contentApi.createContent({
      trendId,
      type: 'script',
      title: mockScript.title,
      content: mockScript.content,
      scriptData: mockScript.scriptData,
      creditsUsed: 10
    })
  }
}

// Leads API
export const leadsApi = {
  // Get all leads for the current user
  getLeads: async (filters?: { status?: string; source?: string; minScore?: number }) => {
    let query = supabase
      .from('leads')
      .select('*')
      .order('lead_score', { ascending: false })

    if (filters?.status) {
      query = query.eq('status', filters.status)
    }
    if (filters?.source) {
      query = query.eq('source', filters.source)
    }
    if (filters?.minScore) {
      query = query.gte('lead_score', filters.minScore)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  // Get lead by ID
  getLead: async (id: string) => {
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  // Generate mock leads for development
  generateMockLeads: async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    const { error } = await supabase.rpc('generate_mock_leads', {
      user_uuid: user.user.id
    })

    if (error) throw error
    return true
  },

  // Automate outreach to a lead
  automateOutreach: async (leadId: string) => {
    // First get the current outreach attempts
    const { data: currentLead, error: fetchError } = await supabase
      .from('leads')
      .select('outreach_attempts')
      .eq('id', leadId)
      .single()

    if (fetchError) throw fetchError

    // In a real implementation, this would send actual emails/DMs
    // For now, we'll simulate the outreach and update the lead status
    const { data, error } = await supabase
      .from('leads')
      .update({
        status: 'contacted',
        last_contacted: new Date().toISOString(),
        outreach_attempts: (currentLead.outreach_attempts || 0) + 1
      })
      .eq('id', leadId)
      .select()
      .single()

    if (error) throw error

    // Simulate sending an email
    await new Promise(resolve => setTimeout(resolve, 2000))

    return {
      success: true,
      message: 'Outreach email sent successfully',
      lead: data
    }
  }
}

// Posts API
export const postsApi = {
  // Get all posts for the current user
  getPosts: async (filters?: { platform?: string; status?: string }) => {
    let query = supabase
      .from('posts')
      .select(`
        *,
        content (
          title,
          type
        )
      `)
      .order('created_at', { ascending: false })

    if (filters?.platform) {
      query = query.eq('platform', filters.platform)
    }
    if (filters?.status) {
      query = query.eq('status', filters.status)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  // Create new post
  createPost: async (post: {
    contentId?: string
    platform: string
    title: string
    description: string
    hashtags?: string[]
  }) => {
    const { data, error } = await supabase
      .from('posts')
      .insert({
        content_id: post.contentId,
        platform: post.platform,
        title: post.title,
        description: post.description,
        hashtags: post.hashtags || [],
        status: 'draft'
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Publish post to platform
  publishPost: async (data: { platform: string; contentId?: string; content: string }) => {
    // Create new post record
    const { data: newPost, error: createError } = await supabase
      .from('posts')
      .insert({
        platform: data.platform,
        content_id: data.contentId,
        title: data.content.substring(0, 100),
        description: data.content,
        status: 'posting'
      })
      .select()
      .single()

    if (createError) throw createError

    // Simulate posting delay
    await new Promise(resolve => setTimeout(resolve, 3000))

    // Update status to posted and add mock engagement data
    const { data: updatedPost, error } = await supabase
      .from('posts')
      .update({
        status: 'posted',
        posted_at: new Date().toISOString(),
        post_url: `https://${data.platform}.com/post/${newPost.id}`,
        reach: Math.floor(Math.random() * 10000) + 1000,
        likes: Math.floor(Math.random() * 500) + 50,
        comments: Math.floor(Math.random() * 50) + 5,
        shares: Math.floor(Math.random() * 20) + 1,
        engagement_data: {
          clicks: Math.floor(Math.random() * 200) + 20,
          saves: Math.floor(Math.random() * 50) + 5,
          profile_visits: Math.floor(Math.random() * 30) + 3
        }
      })
      .eq('id', newPost.id)
      .select()
      .single()

    if (error) throw error

    return {
      success: true,
      message: `Successfully posted to ${data.platform}`,
      post: updatedPost
    }
  },

  // Generate mock posts for development
  generateMockPosts: async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    const { error } = await supabase.rpc('generate_mock_posts', {
      user_uuid: user.user.id
    })

    if (error) throw error
    return true
  }
}

// Video Assets API
export const videoAssetsApi = {
  // Get video assets for content
  getVideoAssets: async (contentId?: string) => {
    let query = supabase
      .from('video_assets')
      .select('*')
      .order('created_at', { ascending: false })

    if (contentId) {
      query = query.eq('content_id', contentId)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  // Generate video assets for content (Pexels mock)
  generateVideoAssets: async (contentId: string, keywords: string[]) => {
    // Call the PostgreSQL function to generate mock assets
    const { error } = await supabase.rpc('generate_mock_video_assets', {
      content_uuid: contentId
    })

    if (error) throw error

    // Return the generated assets
    return await videoAssetsApi.getVideoAssets(contentId)
  },

  // Get voiceover options (ElevenLabs mock)
  getVoiceoverOptions: async () => {
    const { data, error } = await supabase.rpc('generate_voiceover_options')
    if (error) throw error
    return data
  },

  // Update content with video assembly data
  updateContentVideoData: async (contentId: string, videoData: {
    selectedVideoAsset?: string
    selectedVoice?: string
    assemblySettings?: Record<string, unknown>
  }) => {
    const { data, error } = await supabase
      .from('content')
      .update({
        video_data: videoData.assemblySettings || {},
        voiceover_data: { selectedVoice: videoData.selectedVoice },
        visual_assets: videoData.selectedVideoAsset ? [videoData.selectedVideoAsset] : []
      })
      .eq('id', contentId)
      .select()
      .single()

    if (error) throw error
    return data
  }
}

// Credit System API
export const creditApi = {
  // Get credit transactions
  getCreditTransactions: async (limit: number = 10) => {
    const { data, error } = await supabase
      .from('credit_transactions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return data
  },

  // Check if user has low credits
  checkLowCredits: async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    const { data, error } = await supabase.rpc('check_low_credits', {
      user_uuid: user.user.id
    })

    if (error) throw error
    return data
  },

  // Deduct credits for an action
  deductCredits: async (actionType: 'trend_scan' | 'script_generation' | 'video_production' | 'social_post', referenceId?: string) => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    // Define credit costs
    const creditCosts = {
      trend_scan: 5,
      script_generation: 10,
      video_production: 50,
      social_post: 20
    }

    const cost = creditCosts[actionType]
    const description = `${actionType.replace('_', ' ')} - ${cost} credits`

    const { data, error } = await supabase.rpc('deduct_credits', {
      user_uuid: user.user.id,
      credit_amount: cost,
      transaction_desc: description,
      ref_type: actionType,
      ref_id: referenceId || null
    })

    if (error) throw error

    if (!data) {
      throw new Error('Insufficient credits')
    }

    return data
  },

  // Add credits (for bonuses, etc.)
  addCredits: async (amount: number, description: string, referenceType?: string, referenceId?: string) => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    const { data, error } = await supabase.rpc('add_credits', {
      user_uuid: user.user.id,
      credit_amount: amount,
      transaction_desc: description,
      ref_type: referenceType,
      ref_id: referenceId
    })

    if (error) throw error
    return data
  }
}

// Social Connections API
export const socialConnectionsApi = {
  // Get user's social connections
  getSocialConnections: async () => {
    const { data, error } = await supabase
      .from('social_connections')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  // Connect/update social account
  updateSocialConnection: async (platform: string, connectionData: {
    ayrshare_token?: string
    status?: string
    profile_data?: Record<string, unknown>
  }) => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    const { data, error } = await supabase
      .from('social_connections')
      .upsert({
        user_id: user.user.id,
        platform,
        ayrshare_token: connectionData.ayrshare_token,
        status: connectionData.status || 'connected',
        profile_data: connectionData.profile_data || {},
        verification_status: 'verified',
        last_verified: new Date().toISOString()
      }, {
        onConflict: 'user_id,platform'
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Disconnect social account
  disconnectSocialAccount: async (platform: string) => {
    const { error } = await supabase
      .from('social_connections')
      .update({
        status: 'disconnected',
        ayrshare_token: null,
        verification_status: 'pending',
        last_verified: null
      })
      .eq('platform', platform)

    if (error) throw error
    return true
  }
}

// API Keys API
export const apiKeysApi = {
  // Get user's API keys
  getUserApiKeys: async () => {
    const { data, error } = await supabase
      .from('user_api_keys')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  // Save/update API key
  saveApiKey: async (provider: string, apiKey: string) => {
    const { data, error } = await supabase
      .from('user_api_keys')
      .upsert({
        provider,
        api_key: apiKey,
        is_active: true,
        last_used: new Date().toISOString(),
        usage_count: 0
      }, {
        onConflict: 'user_id,provider'
      })
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Delete API key
  deleteApiKey: async (provider: string) => {
    const { error } = await supabase
      .from('user_api_keys')
      .delete()
      .eq('provider', provider)

    if (error) throw error
    return true
  },

  // Get API key (user's or system fallback)
  getApiKey: async (provider: string) => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    const { data, error } = await supabase.rpc('get_api_key', {
      user_uuid: user.user.id,
      provider_name: provider
    })

    if (error) throw error
    return data
  }
}

// Affiliate API
export const affiliateApi = {
  // Get user's affiliate link
  getAffiliateLink: async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    const { data, error } = await supabase
      .from('affiliate_links')
      .select('*')
      .eq('user_id', user.user.id)
      .single()

    // Create affiliate link if it doesn't exist
    if (error && error.code === 'PGRST116') {
      const { data: newLink, error: createError } = await supabase.rpc('create_affiliate_link', {
        user_uuid: user.user.id
      })

      if (createError) throw createError
      return newLink
    } else if (error) {
      throw error
    }

    return data
  },

  // Get affiliate commissions
  getCommissions: async () => {
    const { data, error } = await supabase
      .from('affiliate_commissions')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  }
}

// Analytics API
export const analyticsApi = {
  // Get analytics data for charts
  getAnalytics: async (eventType: string, days: number = 30) => {
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    const { data, error } = await supabase
      .from('analytics_events')
      .select('*')
      .eq('event_type', eventType)
      .gte('event_date', startDate.toISOString().split('T')[0])
      .order('event_date', { ascending: true })

    if (error) throw error
    return data
  },

  // Get combined analytics for dashboard
  getDashboardAnalytics: async (days: number = 30) => {
    const [reachData, leadsData, engagementData] = await Promise.all([
      analyticsApi.getAnalytics('reach', days),
      analyticsApi.getAnalytics('leads', days),
      analyticsApi.getAnalytics('engagement', days)
    ])

    return {
      reach: reachData,
      leads: leadsData,
      engagement: engagementData
    }
  },

  // Generate mock analytics data
  generateMockAnalytics: async (daysBack: number = 30) => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    const { error } = await supabase.rpc('generate_mock_analytics', {
      user_uuid: user.user.id,
      days_back: daysBack
    })

    if (error) throw error
    return true
  }
}
