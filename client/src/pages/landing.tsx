import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Download, RefreshCw } from "lucide-react";

export default function LandingPage() {
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check for error parameters in URL
    const urlParams = new URLSearchParams(window.location.search);
    const error = urlParams.get('error');
    
    if (error === 'not_registered') {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "No account found for your email. Please contact your administrator to request access.",
        duration: 8000,
      });
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (error === 'session_error') {
      toast({
        variant: "destructive",
        title: "Session Error",
        description: "There was a problem with your login session. Please try again.",
        duration: 5000,
      });
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (error === 'disabled') {
      toast({
        variant: "destructive",
        title: "Account Disabled",
        description: "Your account has been disabled. Please contact your administrator.",
        duration: 8000,
      });
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (error === 'pending') {
      toast({
        variant: "destructive",
        title: "Account Pending",
        description: "Your account is pending approval. Please contact your administrator to activate your account.",
        duration: 8000,
      });
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [toast]);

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
      setIsLoggingIn(true);
      window.location.href = '/api/auth/google';
    } catch (error) {
      console.error('Login error:', error);
      setIsLoggingIn(false);
    }
  };

  // Function to create fresh CSV data
  const handleDownloadFreshData = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch('/api/create-fresh-csv');
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('CSV creation failed - Server response:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData
        });
        throw new Error(`Server error: ${response.status} - ${errorData.error || response.statusText}`);
      }

      const result = await response.json();
      
      // Show success message
      console.log('Fresh CSV file created successfully');
      toast({
        title: "Success!",
        description: `Fresh CSV file created: ${result.filename}`,
        duration: 5000,
      });
      
      // Refresh the page after a short delay to show updated data
      setTimeout(() => {
        window.location.reload();
      }, 2000);
      
    } catch (error) {
      console.error('CSV creation failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to create fresh CSV: ${errorMessage}`,
        duration: 5000,
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex bg-gray-950">
      {/* Left Side - Animated Graphics */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-purple-900/20 via-blue-900/20 to-indigo-900/20 backdrop-blur-xl relative overflow-hidden items-center justify-center border-r border-white/5">
        {/* Animated logistics elements */}
        <div className="absolute inset-0">
          {/* Ships */}
          <div className="absolute top-20 left-10 text-purple-400/30 animate-float" style={{ animationDelay: '0s', animationDuration: '6s' }}>
            <i className="fas fa-ship text-6xl"></i>
          </div>
          <div className="absolute bottom-32 right-20 text-blue-400/20 animate-float" style={{ animationDelay: '2s', animationDuration: '8s' }}>
            <i className="fas fa-ship text-4xl"></i>
          </div>
          
          {/* Airplanes */}
          <div className="absolute top-40 right-32 text-indigo-400/25 animate-float" style={{ animationDelay: '1s', animationDuration: '7s' }}>
            <i className="fas fa-plane text-5xl"></i>
          </div>
          <div className="absolute bottom-48 left-24 text-purple-400/30 animate-float" style={{ animationDelay: '3s', animationDuration: '9s' }}>
            <i className="fas fa-plane text-4xl transform rotate-45"></i>
          </div>
          
          {/* Trucks */}
          <div className="absolute top-64 left-32 text-blue-400/20 animate-float" style={{ animationDelay: '1.5s', animationDuration: '6.5s' }}>
            <i className="fas fa-truck text-5xl"></i>
          </div>
          <div className="absolute bottom-20 right-40 text-indigo-400/25 animate-float" style={{ animationDelay: '2.5s', animationDuration: '7.5s' }}>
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
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-blue-400 to-indigo-400 mb-4">Welcome to Voyager</h1>
          <p className="text-xl text-gray-400">Your Enterprise Gateway for Logistics Excellence</p>
          <div className="mt-8 p-4 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10">
            <p className="text-sm text-purple-300">
              <i className="fas fa-info-circle mr-2"></i>
              Access restricted to authorized @ldplogistic.com accounts
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Login Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-gray-950 min-h-screen">
        <div className="w-full max-w-md">
          {/* Logo and Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 shadow-2xl shadow-purple-500/25 mb-6">
              <i className="fas fa-compass text-3xl text-white" data-testid="icon-hero"></i>
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent mb-3">
              Voyager
            </h1>
            <p className="text-gray-400 text-lg">
              Enterprise Resource Planning Gateway
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl shadow-purple-500/10">

            {/* Login Buttons */}
            <div className="space-y-4">
              <Button
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg hover:shadow-blue-500/25 transition-all duration-300 flex items-center justify-center space-x-3 group"
                onClick={handleGoogleLogin}
                data-testid="button-google-login"
                disabled={isLoggingIn}
              >
                <i className="fab fa-google text-xl group-hover:scale-110 transition-transform"></i>
                <span>{isLoggingIn ? 'Redirecting...' : 'Access via Google'}</span>
                <i className="fas fa-arrow-right ml-auto group-hover:translate-x-1 transition-transform"></i>
              </Button>
              
              <Button
                className="w-full bg-gray-800/50 border border-gray-700 text-gray-400 font-semibold py-4 px-6 rounded-2xl shadow-lg transition-all duration-300 flex items-center justify-center space-x-3 opacity-60 cursor-not-allowed"
                disabled
                data-testid="button-microsoft-login"
              >
                <i className="fab fa-microsoft text-xl"></i>
                <span>Microsoft Access</span>
                <span className="ml-auto text-xs bg-gray-700/50 px-2 py-1 rounded-full">Soon</span>
              </Button>
            </div>
            
            {/* Get Fresh CSV Button */}
            <div className="mt-6 pt-6 border-t border-gray-800">
              <Button
                onClick={handleDownloadFreshData}
                disabled={isDownloading}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg hover:shadow-emerald-500/25 transition-all duration-300 flex items-center justify-center space-x-3 group"
                data-testid="button-download-fresh"
              >
                {isDownloading ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <Download className="w-5 h-5" />
                )}
                <span>{isDownloading ? 'Creating Fresh Data...' : 'Get Fresh CSV'}</span>
                {!isDownloading && <i className="fas fa-arrow-right ml-auto group-hover:translate-x-1 transition-transform"></i>}
              </Button>
            </div>
            
            {/* Test Access - For Development */}
            <div className="mt-6 pt-6 border-t border-gray-800">
              <a
                href="/api/auth/test"
                className="w-full flex items-center justify-center text-gray-600 hover:text-gray-400 text-sm transition-colors duration-200"
              >
                <i className="fas fa-flask mr-2"></i>
                <span>Test Access (Development)</span>
              </a>
            </div>
          </div>

          {/* Quick Access */}
          <div className="text-center mt-8">
            <div className="bg-gray-900/30 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-6">
              <h3 className="text-lg font-semibold text-white mb-3">Quick Access</h3>
              <a
                href="/container-tracking"
                className="inline-flex items-center justify-center w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-orange-500/25 transition-all duration-300 space-x-2 group"
                data-testid="link-container-tracking"
              >
                <i className="fas fa-shipping-fast text-xl group-hover:scale-110 transition-transform"></i>
                <span>Container Tracking Dashboard</span>
                <i className="fas fa-external-link-alt ml-auto group-hover:translate-x-1 transition-transform"></i>
              </a>
              <p className="text-gray-400 text-xs mt-2">
                Access container tracking without full login
              </p>
            </div>
          </div>

          {/* Footer Info */}
          <div className="text-center mt-8">
            <p className="text-gray-500 text-sm">
              Enterprise Resource Planning Gateway
            </p>
            <div className="flex items-center justify-center space-x-6 mt-4 text-gray-600">
              <div className="flex items-center space-x-1">
                <i className="fas fa-shield-alt text-emerald-500"></i>
                <span className="text-xs">SSL Secured</span>
              </div>
              <div className="flex items-center space-x-1">
                <i className="fas fa-lock text-blue-500"></i>
                <span className="text-xs">SSO Protected</span>
              </div>
              <div className="flex items-center space-x-1">
                <i className="fas fa-globe text-purple-500"></i>
                <span className="text-xs">Global Access</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-10 -right-10 w-72 h-72 bg-purple-500 rounded-full opacity-10 blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-blue-500 rounded-full opacity-10 blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-500 rounded-full opacity-5 blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>
    </div>
  );
}