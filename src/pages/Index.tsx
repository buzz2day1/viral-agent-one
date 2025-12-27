import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Hero from '@/components/landing/Hero';
import BentoGrid from '@/components/landing/BentoGrid';
import PricingTable from '@/components/landing/PricingTable';
import FounderSection from '@/components/landing/FounderSection';

const Index = () => {
  return (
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
  );
};

export default Index;
