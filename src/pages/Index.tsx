import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Hero from '@/components/landing/Hero';
import BentoGrid from '@/components/landing/BentoGrid';
import PricingTable from '@/components/landing/PricingTable';
import FounderSection from '@/components/landing/FounderSection';
import SEO from '@/components/SEO';

const Index = () => {
  return (
    <>
      <SEO
        title="Viral Agent One - Autonomous AI Marketing Employee"
        description="Transform your marketing with Viral Agent One - the world's most advanced autonomous AI marketing platform. Discover viral trends, generate content, find leads, and automate social media posting 24/7. Start free today!"
        keywords={[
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
        ]}
        structuredData={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "name": "Viral Agent One",
          "description": "Autonomous AI marketing platform that discovers viral trends, creates content, finds leads, and automates social media posting 24/7",
          "url": "https://viralagentone.com",
          "applicationCategory": "BusinessApplication",
          "operatingSystem": "Web Browser",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD",
            "description": "Free tier with 50 credits"
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.9",
            "ratingCount": "1000",
            "bestRating": "5",
            "worstRating": "1"
          }
        }}
      />
      <div className="min-h-screen bg-background overflow-x-hidden">
        <Navbar />
        <main>
          <Hero />
          <BentoGrid />
          <PricingTable />
          <FounderSection />
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Index;
