import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/navbar";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function LandingPage() {
  const [isInitializing, setIsInitializing] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { toast } = useToast();

  console.log('LandingPage rendering');

  useEffect(() => {
    // Initialize GSAP animations with delay for DOM ready
    const initAnimations = () => {
      if (typeof window !== 'undefined' && (window as any).gsap) {
        const gsap = (window as any).gsap;
        
        // Check for elements before animating
        const fadeElements = document.querySelectorAll('.animate-fadeIn');
        const slideElements = document.querySelectorAll('.animate-slideUp');
        const floatElements = document.querySelectorAll('.animate-float');
        
        if (fadeElements.length > 0) {
          gsap.from(fadeElements, {
            duration: 0.6,
            opacity: 0,
            ease: 'power2.out'
          });
        }
        
        if (slideElements.length > 0) {
          gsap.from(slideElements, {
            duration: 0.5,
            y: 30,
            opacity: 0,
            ease: 'power2.out'
          });
        }
        
        if (floatElements.length > 0) {
          gsap.to(floatElements, {
            duration: 6,
            y: -20,
            ease: 'power2.inOut',
            repeat: -1,
            yoyo: true
          });
        }
      }
    };

    // Run after component mount
    const timer = setTimeout(initAnimations, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleGoogleLogin = async () => {
    try {
      window.location.href = '/api/auth/google';
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const handleInitializeSystem = async () => {
    setIsInitializing(true);
    try {
      const response = await apiRequest('POST', '/api/system/init');
      const data = await response.json();
      
      toast({
        title: "Success",
        description: "Demo system initialized! You can now try logging in.",
      });
    } catch (error) {
      toast({
        title: "Error", 
        description: "Failed to initialize system",
        variant: "destructive",
      });
    }
    setIsInitializing(false);
  };

  const handleDemoLogin = async (email: string) => {
    setIsLoggingIn(true);
    try {
      const response = await apiRequest('POST', '/api/auth/demo-login', { email });
      const data = await response.json();
      
      toast({
        title: "Success",
        description: "Demo login successful!",
      });
      
      // Redirect to dashboard
      window.location.href = '/dashboard';
    } catch (error) {
      toast({
        title: "Error",
        description: "Demo login failed. Please initialize the system first.",
        variant: "destructive",
      });
    }
    setIsLoggingIn(false);
  };

  return (
    <div className="relative z-10 min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center animate-fadeIn">
          <div className="neumorphic rounded-3xl p-8 md:p-12 glass-morphism">
            <div className="animate-float">
              <i className="fas fa-rocket text-6xl text-neon-cyan mb-8 glow-text" data-testid="icon-hero"></i>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-neon-cyan to-neon-purple bg-clip-text text-transparent">
              Welcome to SecureGateway
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-300 mb-8 leading-relaxed">
              Your secure portal to access all enterprise applications with advanced user management and role-based access control.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <div className="neumorphic-inset rounded-xl p-6 hover-glow">
                <i className="fas fa-apps text-3xl text-neon-mint mb-4"></i>
                <h3 className="text-lg font-semibold mb-2">Multi-App Access</h3>
                <p className="text-slate-400 text-sm">Seamlessly access all your authorized applications from one secure dashboard.</p>
              </div>
              <div className="neumorphic-inset rounded-xl p-6 hover-glow">
                <i className="fas fa-users-cog text-3xl text-neon-coral mb-4"></i>
                <h3 className="text-lg font-semibold mb-2">User Management</h3>
                <p className="text-slate-400 text-sm">Advanced admin controls for managing users, roles, and granular permissions.</p>
              </div>
              <div className="neumorphic-inset rounded-xl p-6 hover-glow">
                <i className="fas fa-lock text-3xl text-neon-purple mb-4"></i>
                <h3 className="text-lg font-semibold mb-2">Enterprise Security</h3>
                <p className="text-slate-400 text-sm">OAuth 2.0, RBAC, and advanced security measures to protect your data.</p>
              </div>
            </div>
            
            <div className="space-y-4">
              {/* Google Sign-In Button */}
              <Button
                className="neon-border rounded-xl px-8 py-4 font-semibold text-lg bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 hover:from-neon-cyan/30 hover:to-neon-purple/30 transition-all duration-300 hover-glow flex items-center justify-center space-x-3 w-full md:w-auto mx-auto"
                onClick={handleGoogleLogin}
                data-testid="button-google-login"
              >
                <i className="fab fa-google text-xl"></i>
                <span>Sign in with Google</span>
              </Button>
              
              {/* Microsoft Sign-In Button (Disabled Placeholder) */}
              <Button
                className="rounded-xl px-8 py-4 font-semibold text-lg bg-slate-700/50 text-slate-500 cursor-not-allowed flex items-center justify-center space-x-3 w-full md:w-auto mx-auto"
                disabled
                data-testid="button-microsoft-login"
              >
                <i className="fab fa-microsoft text-xl"></i>
                <span>Sign in with Microsoft (Coming Soon)</span>
              </Button>

              {/* Demo Section */}
              <div className="mt-8 pt-8 border-t border-slate-700">
                <h3 className="text-lg font-semibold mb-4 text-center">Demo Mode</h3>
                <p className="text-sm text-slate-400 text-center mb-4">
                  Try the application without Google OAuth setup
                </p>
                
                <div className="flex flex-col space-y-3">
                  <Button
                    className="neumorphic rounded-lg px-6 py-3 font-medium bg-gradient-to-r from-neon-mint/20 to-neon-coral/20 hover:from-neon-mint/30 hover:to-neon-coral/30 transition-all"
                    onClick={handleInitializeSystem}
                    disabled={isInitializing}
                    data-testid="button-init-system"
                  >
                    {isInitializing ? (
                      <i className="fas fa-spinner animate-spin mr-2"></i>
                    ) : (
                      <i className="fas fa-database mr-2"></i>
                    )}
                    Initialize Demo System
                  </Button>
                  
                  <div className="flex space-x-3">
                    <Button
                      className="flex-1 neumorphic-inset rounded-lg px-4 py-2 text-sm hover-glow"
                      onClick={() => handleDemoLogin('admin@demo.com')}
                      disabled={isLoggingIn}
                      data-testid="button-demo-admin"
                    >
                      {isLoggingIn ? (
                        <i className="fas fa-spinner animate-spin mr-2"></i>
                      ) : (
                        <i className="fas fa-user-shield mr-2 text-neon-purple"></i>
                      )}
                      Demo Admin
                    </Button>
                    
                    <Button
                      className="flex-1 neumorphic-inset rounded-lg px-4 py-2 text-sm hover-glow"
                      onClick={() => handleDemoLogin('user@demo.com')}
                      disabled={isLoggingIn}
                      data-testid="button-demo-user"
                    >
                      {isLoggingIn ? (
                        <i className="fas fa-spinner animate-spin mr-2"></i>
                      ) : (
                        <i className="fas fa-user mr-2 text-neon-cyan"></i>
                      )}
                      Demo User
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
