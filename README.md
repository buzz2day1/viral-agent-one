# 🚀 Viral Agent One

**The Most Advanced AI Marketing Platform Ever Created**

Viral Agent One is a comprehensive AI-powered marketing automation platform that replaces entire marketing departments with intelligent AI agents. From trend detection to content creation, social media posting, and lead generation - all automated and optimized for viral growth.

## ✨ Features

### 🤖 AI-Powered Engines
- **Trend Radar**: Real-time viral opportunity detection across all social platforms
- **Content Factory**: AI script generation, voiceover creation, and video assembly
- **Lead Hunter**: Automated B2B prospecting and outreach campaigns
- **Distribution Hub**: One-click multi-platform social media posting
- **Growth Analytics**: TradingView-style performance tracking with real-time metrics

### 💰 Monetization Engine
- **Credit-Based System**: 50 free credits on signup, pay-per-use model
- **API Key Integration**: Users can add their own keys for unlimited usage
- **Affiliate Program**: 50% commission through JVZoo integration
- **Multi-Tier Pricing**: Starter ($39), Unlimited ($67), Agency ($97), White Label ($197)

### 🔗 API Integrations
- **OpenAI**: GPT-4 powered content generation
- **ElevenLabs**: Professional AI voice synthesis
- **Pexels**: Stock video and image library
- **Ayrshare**: Multi-platform social media posting
- **Stripe**: Payment processing (future integration)

### 🎨 Premium UI/UX
- **Glassmorphism Design**: Ultra-modern interface with neon accents
- **Responsive Design**: Perfect on desktop, tablet, and mobile
- **Dark Theme**: Deep black background (#000000) with vibrant neon green (#39FF14)
- **Smooth Animations**: Framer Motion powered interactions
- **Custom Cursor**: Neon trail effects throughout

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Supabase (PostgreSQL, Auth, Edge Functions)
- **State Management**: TanStack Query (React Query)
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Icons**: Lucide React

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or bun
- Supabase account

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/viral-agent-one.git
cd viral-agent-one
```

2. **Install dependencies**
```bash
npm install
# or
bun install
```

3. **Environment Setup**
```bash
cp .env.example .env
```

Add your Supabase credentials:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Database Setup**
Run the `supabase-master-schema.sql` in your Supabase SQL editor.

5. **Add System API Keys** (for credit-based usage)
```sql
INSERT INTO public.system_api_keys (provider, api_key, daily_limit, is_active) VALUES
('openai', 'sk-your-openai-key', 1000, true),
('elevenlabs', 'your-elevenlabs-key', 500, true),
('pexels', 'your-pexels-key', 2000, true),
('ayrshare', 'your-ayrshare-key', 1000, true);
```

6. **Start Development Server**
```bash
npm run dev
# or
bun run dev
```

7. **Build for Production**
```bash
npm run build
```

## 📁 Project Structure

```
viral-agent-one/
├── src/
│   ├── components/
│   │   ├── ui/           # shadcn/ui components
│   │   ├── auth/         # Authentication components
│   │   ├── dashboard/    # Dashboard layout components
│   │   └── landing/      # Landing page components
│   ├── pages/
│   │   ├── dashboard/    # Dashboard pages
│   │   └── *.tsx         # Main pages
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities and API clients
│   └── styles/           # Global styles
├── public/               # Static assets
├── supabase-master-schema.sql  # Complete database schema
└── README.md
```

## 🔧 Configuration

### API Keys Setup

**For Users:**
- Go to Dashboard → API Keys
- Add your own OpenAI, ElevenLabs, Pexels, Ayrshare keys
- Enjoy unlimited usage with no credit costs

**For System (Credit-based):**
- Add system API keys to Supabase `system_api_keys` table
- Users pay with credits when using system APIs
- Automatic rate limiting and usage tracking

### Social Media Integration

1. **TikTok**: Create TikTok Business account → Enable API access
2. **Instagram**: Facebook Developer → Instagram Graph API
3. **YouTube**: Google Cloud Console → YouTube Data API v3
4. **Twitter**: Twitter Developer Portal → API v2
5. **Ayrshare**: Create Ayrshare account → Connect all platforms

## 🎯 Usage Examples

### Generate Viral Content
```typescript
import { contentApi } from '@/lib/api'

// Generate script from trend
const script = await contentApi.generateScript(trendId, customPrompt)

// Create video with AI assembly
const video = await contentApi.createContent({
  type: 'video',
  trendId,
  title: 'Viral TikTok Video',
  scriptData: { duration: '60s', hooks: ['question', 'problem'] }
})
```

### Social Media Posting
```typescript
import { postsApi } from '@/lib/api'

// Post to multiple platforms
await postsApi.publishPost({
  platform: 'tiktok',
  content: 'Your viral content here',
  mediaUrls: ['https://example.com/video.mp4']
})
```

### Lead Generation
```typescript
import { leadsApi } from '@/lib/api'

// Generate and contact leads
const leads = await leadsApi.generateMockLeads()
await leadsApi.automateOutreach(leadId)
```

## 🚀 Deployment

### Vercel/Netlify (Frontend)
```bash
npm run build
# Deploy dist/ folder
```

### Supabase (Backend)
- Database schema already included
- Add system API keys via SQL editor
- Configure authentication settings

### Environment Variables
```env
# Required
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Optional (for development)
OPENAI_API_KEY=sk-...
ELEVENLABS_API_KEY=...
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built by an underdog who refused to give up
- Inspired by the relentless pursuit of innovation
- Dedicated to democratizing AI marketing for everyone

## 📞 Support

- **Email**: support@viralagentone.com
- **Documentation**: [docs.viralagentone.com](https://docs.viralagentone.com)
- **Community**: [Discord](https://discord.gg/viralagentone)

---

**Made with ❤️ by an Underdog**

*Leading the AI Revolution 2025*
