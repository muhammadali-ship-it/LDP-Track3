import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/navbar";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function LandingPage() {
  const [isInitializing, setIsInitializing] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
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
    <div className="relative min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 opacity-10">
        {/* Shipping containers floating */}
        <div className="absolute top-20 left-10 w-16 h-8 bg-orange-400 rounded animate-bounce" style={{ animationDelay: '0s', animationDuration: '4s' }}></div>
        <div className="absolute top-32 right-20 w-20 h-10 bg-blue-500 rounded animate-bounce" style={{ animationDelay: '1s', animationDuration: '5s' }}></div>
        <div className="absolute bottom-40 left-1/4 w-18 h-9 bg-red-500 rounded animate-bounce" style={{ animationDelay: '2s', animationDuration: '6s' }}></div>
        
        {/* Route lines */}
        <svg className="absolute inset-0 w-full h-full">
          <defs>
            <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <path d="M100,200 Q300,100 500,300 T900,200" stroke="url(#routeGradient)" strokeWidth="2" fill="none" strokeDasharray="5,5">
            <animate attributeName="stroke-dashoffset" values="0;10" dur="2s" repeatCount="indefinite"/>
          </path>
          <path d="M200,400 Q400,300 600,500 T1000,400" stroke="url(#routeGradient)" strokeWidth="1" fill="none" strokeDasharray="3,3">
            <animate attributeName="stroke-dashoffset" values="0;6" dur="3s" repeatCount="indefinite"/>
          </path>
        </svg>
      </div>

      <Navbar />

      {/* Main Login Section */}
      <section className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 py-20">
        <div className="w-full max-w-md mx-auto">
          {/* Logo and Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-2xl mb-6 animate-pulse">
              <i className="fas fa-shipping-fast text-3xl text-white" data-testid="icon-hero"></i>
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent mb-2">
              LogiSecure Gateway
            </h1>
            <p className="text-gray-400 text-lg">
              Your unified logistics command center
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
            {/* Quick Stats Bar */}
            <div className="flex justify-between mb-6 p-4 bg-gradient-to-r from-cyan-500/10 to-blue-600/10 rounded-xl border border-cyan-500/20">
              <div className="text-center">
                <i className="fas fa-ship text-cyan-400 text-lg mb-1"></i>
                <div className="text-xs text-gray-300">Ships</div>
                <div className="text-sm font-semibold text-white">247</div>
              </div>
              <div className="text-center">
                <i className="fas fa-truck text-blue-400 text-lg mb-1"></i>
                <div className="text-xs text-gray-300">Trucks</div>
                <div className="text-sm font-semibold text-white">1,823</div>
              </div>
              <div className="text-center">
                <i className="fas fa-boxes text-purple-400 text-lg mb-1"></i>
                <div className="text-xs text-gray-300">Cargo</div>
                <div className="text-sm font-semibold text-white">45.2K</div>
              </div>
              <div className="text-center">
                <i className="fas fa-globe text-green-400 text-lg mb-1"></i>
                <div className="text-xs text-gray-300">Ports</div>
                <div className="text-sm font-semibold text-white">156</div>
              </div>
            </div>

            {/* OAuth Configuration - NEW URL Required */}
            <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
              <div className="text-sm space-y-2">
                <div className="text-red-200 font-medium flex items-center">
                  <i className="fas fa-exclamation-circle mr-2"></i>
                  OAuth Configuration - NEW URL Required
                </div>
                <div className="text-red-300/80 text-xs font-bold">Add this NEW redirect URI to Google Console NOW</div>
                <div className="bg-black/20 p-3 rounded text-xs space-y-2">
                  <div className="text-yellow-300 font-bold">ADD THIS NEW URL:</div>
                  <div className="text-cyan-300 font-mono text-xs break-all">
                    https://77ba1030-cf2c-4aed-87b2-21db36c0f390-00-3a377usq7x5xc.riker.replit.dev/api/auth/google/callback
                  </div>
                  <div className="text-gray-300 mt-3">Also keep these existing URLs:</div>
                  <div className="text-gray-400 font-mono text-xs">
                    • voyagerldp.replit.app/api/auth/google/callback
                  </div>
                  <div className="text-gray-400 font-mono text-xs">
                    • c9f6efd8...32hurzx6bili0.riker.replit.dev/api/auth/google/callback
                  </div>
                  <div className="text-gray-400 font-mono text-xs">
                    • a42c862f...ofdk6jpy1h2r.riker.replit.dev/api/auth/google/callback
                  </div>
                </div>
                <div className="text-red-300/80 text-xs">Go to Google Cloud Console → OAuth Client → Add the NEW URL above</div>
              </div>
            </div>

            {/* Login Buttons */}
            <div className="space-y-4">
              <Button
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg hover:shadow-cyan-500/25 transition-all duration-300 flex items-center justify-center space-x-3 group"
                onClick={handleGoogleLogin}
                data-testid="button-google-login"
              >
                <i className="fab fa-google text-xl group-hover:scale-110 transition-transform"></i>
                <span>Access via Google</span>
                <i className="fas fa-arrow-right ml-auto group-hover:translate-x-1 transition-transform"></i>
              </Button>
              
              <Button
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg hover:shadow-purple-500/25 transition-all duration-300 flex items-center justify-center space-x-3 opacity-50 cursor-not-allowed"
                disabled
                data-testid="button-microsoft-login"
              >
                <i className="fab fa-microsoft text-xl"></i>
                <span>Microsoft Access</span>
                <span className="ml-auto text-xs bg-white/20 px-2 py-1 rounded-full">Soon</span>
              </Button>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white/5 text-gray-400 rounded-full">Demo Environment</span>
                </div>
              </div>

              {/* Demo System Initialize - Made More Prominent */}
              <div className="bg-gradient-to-r from-green-500/10 to-emerald-600/10 rounded-xl p-4 border border-green-500/20">
                <div className="text-center mb-3">
                  <div className="text-green-300 font-medium text-sm mb-1">
                    <i className="fas fa-play-circle mr-2"></i>Try Demo Mode
                  </div>
                  <div className="text-green-400/80 text-xs">Experience the full logistics platform instantly</div>
                </div>
                <Button
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-semibold py-3 px-6 rounded-2xl shadow-lg hover:shadow-green-500/25 transition-all duration-300 flex items-center justify-center space-x-2"
                  onClick={handleInitializeSystem}
                  disabled={isInitializing}
                  data-testid="button-init-system"
                >
                  {isInitializing ? (
                    <i className="fas fa-spinner animate-spin"></i>
                  ) : (
                    <i className="fas fa-rocket"></i>
                  )}
                  <span>Launch Demo Fleet</span>
                </Button>
              </div>
              
              {/* Demo Login Options */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                <Button
                  className="bg-gradient-to-br from-emerald-500/20 to-teal-600/20 hover:from-emerald-500/30 hover:to-teal-600/30 border border-emerald-500/30 text-emerald-300 font-medium py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2"
                  onClick={() => handleDemoLogin('admin@demo.com')}
                  disabled={isLoggingIn}
                  data-testid="button-demo-admin"
                >
                  {isLoggingIn ? (
                    <i className="fas fa-spinner animate-spin"></i>
                  ) : (
                    <i className="fas fa-user-shield"></i>
                  )}
                  <span className="text-sm">Fleet Admin</span>
                </Button>
                
                <Button
                  className="bg-gradient-to-br from-cyan-500/20 to-blue-600/20 hover:from-cyan-500/30 hover:to-blue-600/30 border border-cyan-500/30 text-cyan-300 font-medium py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center space-x-2"
                  onClick={() => handleDemoLogin('user@demo.com')}
                  disabled={isLoggingIn}
                  data-testid="button-demo-user"
                >
                  {isLoggingIn ? (
                    <i className="fas fa-spinner animate-spin"></i>
                  ) : (
                    <i className="fas fa-user"></i>
                  )}
                  <span className="text-sm">Operator</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Footer Info */}
          <div className="text-center mt-8">
            <p className="text-gray-500 text-sm">
              Secure access to logistics platforms
            </p>
            <div className="flex items-center justify-center space-x-6 mt-4 text-gray-400">
              <div className="flex items-center space-x-1">
                <i className="fas fa-shield-alt text-green-400"></i>
                <span className="text-xs">SSL Secured</span>
              </div>
              <div className="flex items-center space-x-1">
                <i className="fas fa-clock text-blue-400"></i>
                <span className="text-xs">24/7 Access</span>
              </div>
              <div className="flex items-center space-x-1">
                <i className="fas fa-globe text-purple-400"></i>
                <span className="text-xs">Global Network</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
