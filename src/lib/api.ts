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

  // Generate script using AI (OpenAI)
  generateScript: async (trendId: string, prompt?: string) => {
    // Deduct credits for script generation
    try {
      await creditApi.deductCredits('script_generation', trendId)
    } catch (error) {
      throw new Error('Insufficient credits for script generation')
    }

    // Get trend details
    const trend = await trendsApi.getTrend(trendId)

    // Get API key
    const apiKey = await apiKeysApi.getApiKey('openai')
    if (!apiKey) {
      throw new Error('OpenAI API key not found. Please add it in API Keys section.')
    }

    const openaiPrompt = prompt || `Create a viral social media script about: ${trend.topic}

Requirements:
- Hook: Attention-grabbing opening (question, problem, or statistic)
- Intro: Explain the trend and its viral potential (${trend.viral_score}% score)
- Body: Key insights, tips, and actionable advice
- CTA: Call to action for engagement

Format as a complete script with timing notes. Make it engaging and shareable.`

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: 'You are a viral content creation expert. Create engaging, shareable scripts that drive social media engagement.'
            },
            {
              role: 'user',
              content: openaiPrompt
            }
          ],
          max_tokens: 1500,
          temperature: 0.7
        })
      })

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`)
      }

      const data = await response.json()
      const generatedContent = data.choices[0].message.content

      // Parse the script content and create structured data
      const scriptData = {
        duration: '60 seconds',
        hooks: ['Question hook', 'Problem hook', 'Statistic hook'],
        structure: ['Hook', 'Intro', 'Body', 'CTA'],
        generatedBy: 'openai'
      }

      // Create content record
      return await contentApi.createContent({
        trendId,
        type: 'script',
        title: `Viral Script: ${trend.topic}`,
        content: generatedContent,
        scriptData,
        creditsUsed: 10
      })
    } catch (error) {
      console.error('OpenAI API error:', error)
      throw new Error('Failed to generate script with OpenAI. Please try again.')
    }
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

  // Publish post to platform (Ayrshare API)
  publishPost: async (data: { platform: string; contentId?: string; content: string; mediaUrls?: string[] }) => {
    // Deduct credits for social post
    try {
      await creditApi.deductCredits('social_post')
    } catch (error) {
      throw new Error('Insufficient credits for social posting')
    }

    // Get Ayrshare API key
    const ayrshareToken = await apiKeysApi.getApiKey('ayrshare')
    if (!ayrshareToken) {
      throw new Error('Ayrshare API key not found. Please add it in API Keys section.')
    }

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

    try {
      // Prepare Ayrshare post data
      const ayrshareData: Record<string, unknown> = {
        post: data.content,
        platforms: [data.platform],
        mediaUrls: data.mediaUrls || []
      }

      // Call Ayrshare API
      const response = await fetch('https://app.ayrshare.com/api/post', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${ayrshareToken}`
        },
        body: JSON.stringify(ayrshareData)
      })

      if (!response.ok) {
        throw new Error(`Ayrshare API error: ${response.status}`)
      }

      const ayrshareResponse = await response.json()

      // Update post with real data from Ayrshare
      const { data: updatedPost, error: updateError } = await supabase
        .from('posts')
        .update({
          status: 'posted',
          posted_at: new Date().toISOString(),
          post_url: ayrshareResponse.postUrls?.[data.platform] || `https://${data.platform}.com/post/${ayrshareResponse.id}`,
          ayrshare_id: ayrshareResponse.id,
          ayrshare_response: ayrshareResponse,
          reach: 0, // Will be updated by analytics later
          likes: 0,
          comments: 0,
          shares: 0,
          engagement_data: {
            ayrshare_status: ayrshareResponse.status,
            post_id: ayrshareResponse.id
          }
        })
        .eq('id', newPost.id)
        .select()
        .single()

      if (updateError) throw updateError

      return {
        success: true,
        message: `Successfully posted to ${data.platform}`,
        post: updatedPost,
        ayrshare_response: ayrshareResponse
      }
    } catch (error) {
      // Update post status to failed
      await supabase
        .from('posts')
        .update({
          status: 'failed',
          ayrshare_response: { error: error instanceof Error ? error.message : 'Unknown error' }
        })
        .eq('id', newPost.id)

      console.error('Ayrshare API error:', error)
      throw new Error('Failed to post to social media. Please try again.')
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

  // Generate video assets for content (Pexels API)
  generateVideoAssets: async (contentId: string, keywords: string[]) => {
    const apiKey = await apiKeysApi.getApiKey('pexels')
    if (!apiKey) {
      throw new Error('Pexels API key not found. Please add it in API Keys section.')
    }

    try {
      const searchQuery = keywords.join(' ') || 'background video'
      const response = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(searchQuery)}&per_page=10&orientation=landscape`, {
        method: 'GET',
        headers: {
          'Authorization': apiKey
        }
      })

      if (!response.ok) {
        throw new Error(`Pexels API error: ${response.status}`)
      }

      const data = await response.json()

      // Transform Pexels response and save to database
      const videoAssets = data.videos.map((video: Record<string, unknown>) => {
        const videoFiles = video.video_files as unknown[] || []
        const user = video.user as Record<string, unknown> || {}
        return {
          content_id: contentId,
          asset_type: 'video',
          asset_url: (videoFiles[0] as Record<string, unknown>)?.link as string || video.url as string,
          thumbnail_url: video.image as string,
          title: (user.name as string) || 'Pexels Video',
          description: video.url as string,
          metadata: {
            duration: video.duration as number,
            width: video.width as number,
            height: video.height as number,
            fps: (videoFiles[0] as Record<string, unknown>)?.fps as number || 30,
            file_size: (videoFiles[0] as Record<string, unknown>)?.file_size as number || 0,
            source: 'pexels',
            video_id: video.id as string
          },
          tags: keywords,
          is_active: true
        }
      })

      // Insert video assets into database
      const { data: insertedAssets, error: insertError } = await supabase
        .from('video_assets')
        .insert(videoAssets)
        .select()

      if (insertError) throw insertError

      return insertedAssets
    } catch (error) {
      console.error('Pexels API error:', error)
      throw new Error('Failed to fetch video assets from Pexels. Please try again.')
    }
  },

  // Get voiceover options (ElevenLabs API)
  getVoiceoverOptions: async () => {
    const apiKey = await apiKeysApi.getApiKey('elevenlabs')
    if (!apiKey) {
      throw new Error('ElevenLabs API key not found. Please add it in API Keys section.')
    }

    try {
      const response = await fetch('https://api.elevenlabs.io/v1/voices', {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'xi-api-key': apiKey,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`ElevenLabs API error: ${response.status}`)
      }

      const data = await response.json()

      // Transform ElevenLabs response to our format
      return data.voices.map((voice: Record<string, unknown>) => {
        const labels = voice.labels as Record<string, unknown> || {}
        return {
          id: voice.voice_id as string,
          name: voice.name as string,
          language: (voice.language as string) || 'en',
          accent: (voice.accent as string) || 'neutral',
          gender: (labels.gender as string) || 'neutral',
          age: (labels.age as string) || 'adult',
          style: (labels.style as string) || 'neutral',
          preview_url: voice.preview_url as string,
          description: (voice.description as string) || `${voice.name} - ${(labels.accent as string) || 'Neutral'} accent`
        }
      })
    } catch (error) {
      console.error('ElevenLabs API error:', error)
      throw new Error('Failed to fetch voice options from ElevenLabs. Please try again.')
    }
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
  // Get user's affiliate stats
  getAffiliateStats: async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    const { data, error } = await supabase.rpc('get_affiliate_stats', {
      user_uuid: user.user.id
    })

    if (error) throw error
    return data
  },

  // Get live click stats (today's clicks)
  getLiveClickStats: async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    const { data, error } = await supabase.rpc('get_live_click_stats', {
      affiliate_uuid: user.user.id
    })

    if (error) throw error
    return data
  },

  // Get affiliate link
  getAffiliateLink: async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    // Try to get existing link
    const { data: existingLink, error } = await supabase
      .from('affiliate_links')
      .select('*')
      .eq('user_id', user.user.id)
      .single()

    if (existingLink) {
      return existingLink
    }

    // Create new affiliate link if doesn't exist
    const { data: newLink, error: createError } = await supabase.rpc('create_affiliate_link', {
      user_uuid: user.user.id
    })

    if (createError) throw createError
    return newLink
  },

  // Get affiliate commissions
  getCommissions: async () => {
    const { data, error } = await supabase
      .from('affiliate_commissions')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  // Get withdrawal history
  getWithdrawalHistory: async () => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    const { data, error } = await supabase.rpc('get_withdrawal_history', {
      affiliate_uuid: user.user.id
    })

    if (error) throw error
    return data
  },

  // Request withdrawal
  requestWithdrawal: async (amount: number, paymentMethod: string, paymentDetails?: Record<string, unknown>) => {
    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error('User not authenticated')

    const { data, error } = await supabase.rpc('process_affiliate_withdrawal', {
      affiliate_uuid: user.user.id,
      withdrawal_amount: amount,
      payment_method: paymentMethod,
      payment_details: paymentDetails || {}
    })

    if (error) throw error
    return data
  },

  // Track affiliate click (for external links)
  trackClick: async (affiliateCode: string) => {
    const { data, error } = await supabase.rpc('track_affiliate_click', {
      affiliate_code_param: affiliateCode
    })

    if (error) throw error
    return data
  },

  // Get top affiliates leaderboard
  getTopAffiliates: async (limit: number = 10) => {
    const { data, error } = await supabase.rpc('get_top_affiliates', {
      limit_count: limit
    })

    if (error) throw error
    return data
  },

  // Get affiliate dashboard data (for admin)
  getAffiliateDashboard: async () => {
    const { data, error } = await supabase
      .from('affiliate_dashboard')
      .select('*')
      .limit(50)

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
