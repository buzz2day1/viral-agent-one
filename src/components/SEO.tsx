import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string[];
  canonical?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'product';
  twitterCard?: 'summary' | 'summary_large_image' | 'app' | 'player';
  structuredData?: object;
  noindex?: boolean;
  article?: {
    publishedTime?: string;
    modifiedTime?: string;
    author?: string;
    section?: string;
    tags?: string[];
  };
}

const SEO = ({
  title,
  description,
  keywords = [],
  canonical,
  ogImage,
  ogType = 'website',
  twitterCard = 'summary_large_image',
  structuredData,
  noindex = false,
  article
}: SEOProps) => {
  // Default values
  const defaultTitle = "Viral Agent One - Autonomous AI Marketing Employee | AI-Powered Marketing Automation";
  const defaultDescription = "Transform your marketing with Viral Agent One - the world's most advanced autonomous AI marketing platform. Discover viral trends, generate content, find leads, and automate social media posting 24/7. Start free today!";
  const defaultKeywords = [
    "AI marketing automation",
    "autonomous marketing AI",
    "viral content creation",
    "lead generation AI",
    "social media automation",
    "marketing AI platform",
    "AI marketing tools",
    "viral trend detection",
    "content marketing AI",
    "B2B lead generation"
  ];

  // Combine default and custom keywords
  const allKeywords = [...defaultKeywords, ...keywords];

  // Generate title with proper format
  const fullTitle = title ? `${title} | Viral Agent One` : defaultTitle;

  // Generate meta description
  const metaDescription = description || defaultDescription;

  // Generate canonical URL
  const canonicalUrl = canonical || (typeof window !== 'undefined' ? window.location.href : 'https://viralagentone.com');

  // Generate Open Graph image
  const ogImageUrl = ogImage || 'https://viralagentone.com/og-image.jpg';

  // Generate structured data for articles
  const articleStructuredData = article ? {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": title,
    "description": metaDescription,
    "image": ogImageUrl,
    "author": {
      "@type": "Organization",
      "name": article.author || "Viral Agent One"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Viral Agent One",
      "logo": {
        "@type": "ImageObject",
        "url": "https://viralagentone.com/logo.png"
      }
    },
    "datePublished": article.publishedTime,
    "dateModified": article.modifiedTime,
    "articleSection": article.section,
    "keywords": article.tags?.join(', ')
  } : null;

  // Combine all structured data
  const allStructuredData = structuredData ? [structuredData] : [];
  if (articleStructuredData) {
    allStructuredData.push(articleStructuredData);
  }

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      <meta name="keywords" content={allKeywords.join(', ')} />
      <meta name="author" content="Viral Agent One" />
      <meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'} />
      <meta name="googlebot" content={noindex ? 'noindex, nofollow' : 'index, follow'} />
      <meta name="bingbot" content={noindex ? 'noindex, nofollow' : 'index, follow'} />

      {/* Canonical URL */}
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content="Viral Agent One" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:image" content={ogImageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={title ? `${title} - Viral Agent One` : "Viral Agent One - AI Marketing Automation Platform"} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:locale" content="en_US" />

      {/* Article specific Open Graph tags */}
      {article?.publishedTime && <meta property="article:published_time" content={article.publishedTime} />}
      {article?.modifiedTime && <meta property="article:modified_time" content={article.modifiedTime} />}
      {article?.author && <meta property="article:author" content={article.author} />}
      {article?.section && <meta property="article:section" content={article.section} />}
      {article?.tags && article.tags.map(tag => (
        <meta key={tag} property="article:tag" content={tag} />
      ))}

      {/* Twitter Card */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:site" content="@viralagentone" />
      <meta name="twitter:creator" content="@viralagentone" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={ogImageUrl} />
      <meta name="twitter:image:alt" content={title ? `${title} - Viral Agent One` : "Viral Agent One AI Marketing Platform"} />

      {/* Additional SEO Meta Tags */}
      <meta name="application-name" content="Viral Agent One" />
      <meta name="apple-mobile-web-app-title" content="Viral Agent One" />
      <meta name="theme-color" content="#39FF14" />
      <meta name="msapplication-TileColor" content="#39FF14" />

      {/* Security Headers */}
      <meta http-equiv="X-Content-Type-Options" content="nosniff" />
      <meta http-equiv="X-Frame-Options" content="DENY" />
      <meta http-equiv="X-XSS-Protection" content="1; mode=block" />
      <meta http-equiv="Referrer-Policy" content="strict-origin-when-cross-origin" />

      {/* Performance Optimization */}
      <link rel="dns-prefetch" href="//fonts.googleapis.com" />
      <link rel="dns-prefetch" href="//fonts.gstatic.com" />
      <link rel="preconnect" href="https://fonts.googleapis.com" crossOrigin="" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />

      {/* Structured Data */}
      {allStructuredData.map((data, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(data)}
        </script>
      ))}

      {/* Preload critical resources */}
      <link rel="preload" href="/favicon.png" as="image" />
      <link rel="preload" href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700&display=swap" as="style" />

      {/* Favicons */}
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon.png" />
      <link rel="icon" type="image/png" sizes="16x16" href="/favicon.png" />
      <link rel="apple-touch-icon" sizes="180x180" href="/favicon.png" />
      <link rel="manifest" href="/site.webmanifest" />
      <link rel="shortcut icon" href="/favicon.png" />
      <meta name="msapplication-TileImage" content="/favicon.png" />
      <meta name="msapplication-config" content="/browserconfig.xml" />
    </Helmet>
  );
};

export default SEO;
