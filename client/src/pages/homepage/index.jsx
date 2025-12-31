import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useClerk, SignedIn, SignedOut, UserButton } from '@clerk/clerk-react';

// Import your UI components
import RoleBasedHeader from '../../components/ui/RoleBasedHeader';
import HeroSection from './components/HeroSection';
import ServiceCategories from './components/ServiceCategories';
//import StatsSection from './components/StatsSection';
import HowItWorks from './components/HowItWorks';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';

const Homepage = () => {
  const navigate = useNavigate();
  const { isSignedIn } = useAuth();
  const { getToken } = useAuth();
  const { openSignIn } = useClerk();
  
  const [isLoading, setIsLoading] = useState(true);

  // Effect to simulate initial page load
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  // Handler for the citizen login/dashboard button
  const handleCitizenLogin = () => {
    if (isSignedIn) {
      navigate('/ai-chatbot-interface');
    } else {
      // Open the sign-in modal and redirect to the chatbot after success
      openSignIn({ afterSignInUrl: '/ai-chatbot-interface' });
    }
  };

  // Handler for the official login/dashboard button
  const handleOfficialLogin = () => {
    if (isSignedIn) {
      navigate('/approver-dashboard');
    } else {
      // Open the sign-in modal and redirect to the dashboard after success
      openSignIn({ afterSignInUrl: '/approver-dashboard' });
    }
  };

  // Loading spinner for initial load
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="flex items-center justify-center w-16 h-16 bg-primary rounded-full mx-auto mb-4 animate-gentle-pulse">
            <div className="w-8 h-8 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h2 className="text-xl font-semibold text-foreground">Initializing GRAMIBOT...</h2>
        </div>
      </div>
    );
  }

  const loadSubmissions = async () => {
    try {
      const token = await getToken();
      const submissions = await fetchSubmissions(token);
      // ...handle submissions...
    } catch (error) {
      console.error('Failed to fetch submissions:', error);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header that dynamically changes based on login state */}
      <header>
        <SignedOut>
          <RoleBasedHeader userRole="public" />
        </SignedOut>
        <SignedIn>
          {/* You can enhance this to show user's actual role later */}
          <RoleBasedHeader userRole="citizen" userName="Authenticated User">
             <UserButton afterSignOutUrl="/" />
          </RoleBasedHeader>
        </SignedIn>
      </header>
      
      <main className="pt-16">
        <HeroSection 
          onCitizenLogin={handleCitizenLogin}
          onOfficialLogin={handleOfficialLogin}
        />
        <ServiceCategories />
        <HowItWorks />
        {/* <StatsSection /> */}
        {/* <ContactSection /> */}
      </main>
      
      <Footer />
    </div>
  );
};

export default Homepage;