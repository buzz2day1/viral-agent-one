import AuthForm from '@/components/auth/AuthForm';
import SEO from '@/components/SEO';

const Signup = () => {
  return (
    <>
      <SEO
        title="Sign Up - Start Your AI Marketing Journey"
        description="Join Viral Agent One today and get your autonomous AI marketing employee. Discover viral trends, generate content, find leads automatically. Start with 50 free credits!"
        keywords={[
          "AI marketing signup",
          "marketing automation free trial",
          "viral content AI",
          "lead generation platform",
          "marketing AI tools",
          "business automation",
          "marketing software"
        ]}
        ogType="website"
        noindex={false}
        structuredData={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": "Sign Up - Viral Agent One",
          "description": "Create your account and start using the world's most advanced autonomous AI marketing platform",
          "url": "https://viralagentone.com/signup",
          "isPartOf": {
            "@type": "WebSite",
            "name": "Viral Agent One",
            "url": "https://viralagentone.com"
          },
          "potentialAction": {
            "@type": "RegisterAction",
            "target": "https://viralagentone.com/signup",
            "description": "Sign up for a free account"
          }
        }}
      />
      <AuthForm type="signup" />
    </>
  );
};

export default Signup;
