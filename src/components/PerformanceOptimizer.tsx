import { useEffect } from 'react';

interface PerformanceOptimizerProps {
  preloadImages?: string[];
  preloadFonts?: string[];
  dnsPrefetch?: string[];
  preconnect?: string[];
  children: React.ReactNode;
}

const PerformanceOptimizer = ({
  preloadImages = [],
  preloadFonts = [],
  dnsPrefetch = [],
  preconnect = [],
  children
}: PerformanceOptimizerProps) => {
  useEffect(() => {
    // Preload critical images
    preloadImages.forEach((src) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = src;
      link.fetchPriority = 'high';
      link.setAttribute('data-temp', 'true');
      document.head.appendChild(link);
    });

    // Preload critical fonts
    preloadFonts.forEach((href) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'font';
      link.href = href;
      link.type = 'font/woff2';
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    });

    // DNS prefetch
    dnsPrefetch.forEach((href) => {
      const link = document.createElement('link');
      link.rel = 'dns-prefetch';
      link.href = href;
      document.head.appendChild(link);
    });

    // Preconnect
    preconnect.forEach((href) => {
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = href;
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    });

    // Cleanup function
    return () => {
      // Remove dynamically added links on unmount
      const links = document.querySelectorAll('link[data-temp="true"]');
      links.forEach(link => link.remove());
    };
  }, [preloadImages, preloadFonts, dnsPrefetch, preconnect]);

  return <>{children}</>;
};

export default PerformanceOptimizer;
