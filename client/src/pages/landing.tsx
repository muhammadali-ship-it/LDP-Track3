import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Download, RefreshCw } from "lucide-react";

export default function LandingPage() {
  const [isDownloading, setIsDownloading] = useState(false);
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

  // Function to create fresh CSV data
  const handleDownloadFreshData = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch('/api/create-fresh-csv');
      
      if (!response.ok) {
        throw new Error('Failed to create fresh CSV file');
      }

      const result = await response.json();
      
      // Show success message
      console.log('Fresh CSV file created successfully');
      toast({
        title: "CSV Created Successfully",
        description: `${result.filename} has been created with fresh Terminal49 data`,
        duration: 5000,
      });
      
    } catch (error) {
      console.error('CSV creation failed:', error);
      toast({
        variant: "destructive",
        title: "CSV Creation Failed",
        description: "Failed to create fresh CSV file. Please try again.",
        duration: 5000,
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex bg-gray-950">
      {/* Left Side - Animated Graphics */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-orange-900/20 via-red-900/20 to-amber-900/20 backdrop-blur-xl relative overflow-hidden items-center justify-center border-r border-white/5">
        {/* Animated container tracking elements */}
        <div className="absolute inset-0">
          {/* Ships */}
          <div className="absolute top-20 left-10 text-orange-400/30 animate-float" style={{ animationDelay: '0s', animationDuration: '6s' }}>
            <i className="fas fa-ship text-6xl"></i>
          </div>
          <div className="absolute bottom-32 right-20 text-red-400/20 animate-float" style={{ animationDelay: '2s', animationDuration: '8s' }}>
            <i className="fas fa-ship text-4xl"></i>
          </div>
          
          {/* Containers */}
          <div className="absolute top-40 right-32 text-amber-400/25 animate-float" style={{ animationDelay: '1s', animationDuration: '7s' }}>
            <i className="fas fa-boxes text-5xl"></i>
          </div>
          <div className="absolute bottom-48 left-24 text-orange-400/30 animate-float" style={{ animationDelay: '3s', animationDuration: '9s' }}>
            <i className="fas fa-boxes text-4xl"></i>
          </div>
          
          {/* Trucks */}
          <div className="absolute top-64 left-32 text-red-400/20 animate-float" style={{ animationDelay: '1.5s', animationDuration: '6.5s' }}>
            <i className="fas fa-truck text-5xl"></i>
          </div>
          <div className="absolute bottom-20 right-40 text-amber-400/25 animate-float" style={{ animationDelay: '2.5s', animationDuration: '7.5s' }}>
            <i className="fas fa-truck text-4xl"></i>
          </div>
          
          {/* Route lines */}
          <svg className="absolute inset-0 w-full h-full">
            <defs>
              <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f97316" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#dc2626" stopOpacity="0.1" />
              </linearGradient>
            </defs>
            <path d="M100,200 Q300,100 500,300 T900,200" stroke="url(#routeGradient)" strokeWidth="2" fill="none" strokeDasharray="5,5">
              <animate attributeName="stroke-dashoffset" values="0;10" dur="3s" repeatCount="indefinite"/>
            </path>
            <path d="M50,400 Q250,300 450,500 T850,400" stroke="url(#routeGradient)" strokeWidth="1.5" fill="none" strokeDasharray="4,4">
              <animate attributeName="stroke-dashoffset" values="0;8" dur="4s" repeatCount="indefinite"/>
            </path>
          </svg>
        </div>
        
        {/* Center text on left side */}
        <div className="relative z-10 text-center px-12">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-red-400 to-amber-400 mb-4">LDP Track</h1>
          <p className="text-xl text-gray-400">Container Tracking & Logistics Dashboard</p>
          <div className="mt-8 p-4 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10">
            <p className="text-sm text-orange-300">
              <i className="fas fa-shipping-fast mr-2"></i>
              Real-time container tracking and shipment monitoring
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Main Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-gray-950 min-h-screen">
        <div className="w-full max-w-md">
          {/* Logo and Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-600 to-red-600 shadow-2xl shadow-orange-500/25 mb-6">
              <i className="fas fa-shipping-fast text-3xl text-white" data-testid="icon-hero"></i>
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-400 via-red-400 to-amber-400 bg-clip-text text-transparent mb-3">
              LDP Track
            </h1>
            <p className="text-gray-400 text-lg">
              Container Tracking Dashboard
            </p>
          </div>

          {/* Quick Access */}
          <div className="text-center">
            <div className="bg-gray-900/30 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-6 space-y-4">
              <h3 className="text-lg font-semibold text-white mb-3">Quick Access</h3>
              
              {/* Get Fresh CSV Button */}
              <Button
                onClick={handleDownloadFreshData}
                disabled={isDownloading}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-emerald-500/25 transition-all duration-300 space-x-2 group"
                data-testid="button-get-fresh-csv"
              >
                {isDownloading ? (
                  <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                ) : (
                  <Download className="w-5 h-5 mr-2" />
                )}
                <span>{isDownloading ? 'Creating CSV...' : 'Get Fresh CSV Data'}</span>
                {!isDownloading && <i className="fas fa-download ml-auto group-hover:translate-x-1 transition-transform"></i>}
              </Button>
              <p className="text-gray-400 text-xs">
                Fetch latest shipment data from Terminal49 API
              </p>
              
              {/* Container Tracking Link */}
              <a
                href="/container-tracking"
                className="inline-flex items-center justify-center w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-orange-500/25 transition-all duration-300 space-x-2 group"
                data-testid="link-container-tracking"
              >
                <i className="fas fa-shipping-fast text-xl group-hover:scale-110 transition-transform"></i>
                <span>Container Tracking Dashboard</span>
                <i className="fas fa-external-link-alt ml-auto group-hover:translate-x-1 transition-transform"></i>
              </a>
              <p className="text-gray-400 text-xs mb-3">
                View and track your containers
              </p>
              
              {/* Admin Panel Link */}
              <a
                href="/admin"
                className="inline-flex items-center justify-center w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-purple-500/25 transition-all duration-300 space-x-2 group"
                data-testid="link-admin-panel"
              >
                <i className="fas fa-user-shield text-xl group-hover:scale-110 transition-transform"></i>
                <span>Admin Panel</span>
                <i className="fas fa-external-link-alt ml-auto group-hover:translate-x-1 transition-transform"></i>
              </a>
              <p className="text-gray-400 text-xs">
                Manage users and shipment access
              </p>
            </div>
          </div>

          {/* Footer Info */}
          <div className="text-center mt-8">
            <p className="text-gray-500 text-sm">
              Container Tracking & Logistics Dashboard
            </p>
            <div className="flex items-center justify-center space-x-6 mt-4 text-gray-600">
              <div className="flex items-center space-x-1">
                <i className="fas fa-shield-alt text-emerald-500"></i>
                <span className="text-xs">SSL Secured</span>
              </div>
              <div className="flex items-center space-x-1">
                <i className="fas fa-shipping-fast text-orange-500"></i>
                <span className="text-xs">Real-time Tracking</span>
              </div>
              <div className="flex items-center space-x-1">
                <i className="fas fa-globe text-red-500"></i>
                <span className="text-xs">Global Coverage</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-10 -right-10 w-72 h-72 bg-orange-500 rounded-full opacity-10 blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-red-500 rounded-full opacity-10 blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-amber-500 rounded-full opacity-5 blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>
    </div>
  );
}