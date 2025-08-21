import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function LandingPage() {
  const [isInitializing, setIsInitializing] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const { toast } = useToast();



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

  const handleDemoLogin = async () => {
    setIsLoggingIn(true);
    try {
      const response = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Demo Mode Activated",
          description: "Logged in as demo admin user",
        });
        
        // Redirect to admin dashboard
        setTimeout(() => {
          window.location.href = '/admin';
        }, 500);
      } else {
        throw new Error(data.message || 'Demo login failed');
      }
    } catch (error) {
      toast({
        title: "Demo Login Failed",
        description: "Unable to start demo mode. Please try again.",
        variant: "destructive",
      });
    }
    setIsLoggingIn(false);
  };

  return (
    <div className="relative min-h-screen flex">
      {/* Left Side - Animated Graphics */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 relative overflow-hidden items-center justify-center">
        {/* Animated logistics elements */}
        <div className="absolute inset-0">
          {/* Ships */}
          <div className="absolute top-20 left-10 text-white/30 animate-float" style={{ animationDelay: '0s', animationDuration: '6s' }}>
            <i className="fas fa-ship text-6xl"></i>
          </div>
          <div className="absolute bottom-32 right-20 text-white/20 animate-float" style={{ animationDelay: '2s', animationDuration: '8s' }}>
            <i className="fas fa-ship text-4xl"></i>
          </div>
          
          {/* Airplanes */}
          <div className="absolute top-40 right-32 text-white/25 animate-float" style={{ animationDelay: '1s', animationDuration: '7s' }}>
            <i className="fas fa-plane text-5xl"></i>
          </div>
          <div className="absolute bottom-48 left-24 text-white/30 animate-float" style={{ animationDelay: '3s', animationDuration: '9s' }}>
            <i className="fas fa-plane text-4xl transform rotate-45"></i>
          </div>
          
          {/* Trucks */}
          <div className="absolute top-64 left-32 text-white/20 animate-float" style={{ animationDelay: '1.5s', animationDuration: '6.5s' }}>
            <i className="fas fa-truck text-5xl"></i>
          </div>
          <div className="absolute bottom-20 right-40 text-white/25 animate-float" style={{ animationDelay: '2.5s', animationDuration: '7.5s' }}>
            <i className="fas fa-truck text-4xl"></i>
          </div>
          
          {/* Containers */}
          <div className="absolute top-32 left-1/2 text-white/15 animate-float" style={{ animationDelay: '0.5s', animationDuration: '8s' }}>
            <i className="fas fa-boxes text-6xl"></i>
          </div>
          
          {/* Route lines */}
          <svg className="absolute inset-0 w-full h-full">
            <defs>
              <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <path d="M100,200 Q300,100 500,300 T900,200" stroke="url(#routeGradient)" strokeWidth="2" fill="none" strokeDasharray="5,5">
              <animate attributeName="stroke-dashoffset" values="0;10" dur="3s" repeatCount="indefinite"/>
            </path>
            <path d="M50,400 Q250,300 450,500 T850,400" stroke="url(#routeGradient)" strokeWidth="1.5" fill="none" strokeDasharray="4,4">
              <animate attributeName="stroke-dashoffset" values="0;8" dur="4s" repeatCount="indefinite"/>
            </path>
            <path d="M150,100 Q350,200 550,150 T950,300" stroke="url(#routeGradient)" strokeWidth="1" fill="none" strokeDasharray="3,3">
              <animate attributeName="stroke-dashoffset" values="0;6" dur="5s" repeatCount="indefinite"/>
            </path>
          </svg>
        </div>
        
        {/* Center text on left side */}
        <div className="relative z-10 text-center px-12">
          <h1 className="text-5xl font-bold text-white mb-4">Welcome to Voyager</h1>
          <p className="text-xl text-white/80">Your Enterprise Gateway for Logistics Excellence</p>
        </div>
      </div>

      {/* Right Side - Login Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 via-white to-blue-50 min-h-screen">
        <div className="w-full max-w-md">
          {/* Logo and Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-2xl mb-6">
              <i className="fas fa-compass text-3xl text-white" data-testid="icon-hero"></i>
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-3">
              Voyager
            </h1>
            <p className="text-gray-600 text-lg">
              Enterprise Resource Planning Gateway
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-white backdrop-blur-xl border border-gray-200 rounded-3xl p-8 shadow-2xl">

            {/* Login Buttons */}
            <div className="space-y-4">
              <Button
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg hover:shadow-blue-500/25 transition-all duration-300 flex items-center justify-center space-x-3 group"
                onClick={handleGoogleLogin}
                data-testid="button-google-login"
                disabled={isLoggingIn}
              >
                <i className="fab fa-google text-xl group-hover:scale-110 transition-transform"></i>
                <span>Access via Google</span>
                <i className="fas fa-arrow-right ml-auto group-hover:translate-x-1 transition-transform"></i>
              </Button>
              
              {/* Demo Mode Button (Development Only) */}
              <Button
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg hover:shadow-green-500/25 transition-all duration-300 flex items-center justify-center space-x-3 group"
                  onClick={handleDemoLogin}
                  data-testid="button-demo-login"
                  disabled={isLoggingIn}
                >
                  <i className="fas fa-user-shield text-xl group-hover:scale-110 transition-transform"></i>
                  <span>{isLoggingIn ? 'Activating Demo Mode...' : 'Demo Admin Access'}</span>
                  <i className="fas fa-magic ml-auto group-hover:rotate-12 transition-transform"></i>
                </Button>
              
              <Button
                className="w-full bg-gradient-to-r from-gray-300 to-gray-400 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg transition-all duration-300 flex items-center justify-center space-x-3 opacity-60 cursor-not-allowed"
                disabled
                data-testid="button-microsoft-login"
              >
                <i className="fab fa-microsoft text-xl"></i>
                <span>Microsoft Access</span>
                <span className="ml-auto text-xs bg-white/20 px-2 py-1 rounded-full">Soon</span>
              </Button>

              {/* Demo Mode Indicator */}
              <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                <div className="flex items-center space-x-2 text-amber-700 text-sm">
                  <i className="fas fa-info-circle"></i>
                  <span className="font-medium">Development Mode</span>
                </div>
                <p className="text-xs text-amber-600 mt-1">
                  Demo admin access available for testing before deployment
                </p>
              </div>

            </div>
          </div>

          {/* Footer Info */}
          <div className="text-center mt-8">
            <p className="text-gray-600 text-sm">
              Enterprise Resource Planning Gateway
            </p>
            <div className="flex items-center justify-center space-x-6 mt-4 text-gray-500">
              <div className="flex items-center space-x-1">
                <i className="fas fa-shield-alt text-green-600"></i>
                <span className="text-xs">SSL Secured</span>
              </div>
              <div className="flex items-center space-x-1">
                <i className="fas fa-lock text-blue-600"></i>
                <span className="text-xs">SSO Protected</span>
              </div>
              <div className="flex items-center space-x-1">
                <i className="fas fa-building text-purple-600"></i>
                <span className="text-xs">Enterprise Ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
