import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

export default function LoginPage() {
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isManualLogin, setIsManualLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Check for error parameters in URL
    const urlParams = new URLSearchParams(window.location.search);
    const error = urlParams.get('error');
    
    // Check for access denied message from localStorage
    const accessDeniedMessage = localStorage.getItem('access_denied_message');
    if (accessDeniedMessage) {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: accessDeniedMessage,
        duration: 8000,
      });
      localStorage.removeItem('access_denied_message');
    } else if (error === 'not_registered') {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "No account found for your email. Please contact your administrator.",
        duration: 8000,
      });
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (error === 'session_error') {
      toast({
        variant: "destructive",
        title: "Session Error",
        description: "There was a problem with your login session. Please try again.",
        duration: 5000,
      });
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [toast]);

  const handleGoogleLogin = async () => {
    try {
      setIsLoggingIn(true);
      window.location.href = '/api/auth/google';
    } catch (error) {
      console.error('Login error:', error);
      setIsLoggingIn(false);
    }
  };

  const handleManualLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter both email and password.",
      });
      return;
    }

    try {
      setIsLoggingIn(true);
      const response = await apiRequest('POST', '/api/auth/login', {
        email,
        password,
      });
      
      const data = await response.json();
      
      // Store session ID in localStorage
      localStorage.setItem('sessionId', data.sessionId);
      
      // Update the user query cache to reflect the logged-in state
      const queryClient = await import('@/lib/queryClient').then(m => m.queryClient);
      queryClient.setQueryData(['/api/user/me'], data.user);
      
      toast({
        title: "Success",
        description: `Welcome back, ${data.user.name}!`,
      });
      
      // Redirect to admin panel
      setLocation('/admin');
    } catch (error: any) {
      console.error('Login error:', error);
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message || "Invalid email or password.",
      });
    } finally {
      setIsLoggingIn(false);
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

      {/* Right Side - Login Section */}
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

          {/* Login Card */}
          <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl shadow-orange-500/10">
            {/* Login Options */}
            <div className="space-y-4">
              {!isManualLogin ? (
                <>
                  <Button
                    className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg hover:shadow-orange-500/25 transition-all duration-300 flex items-center justify-center space-x-3 group"
                    onClick={handleGoogleLogin}
                    data-testid="button-google-login"
                    disabled={isLoggingIn}
                  >
                    <i className="fab fa-google text-xl group-hover:scale-110 transition-transform"></i>
                    <span>{isLoggingIn ? 'Redirecting...' : 'Sign in with Google'}</span>
                    <i className="fas fa-arrow-right ml-auto group-hover:translate-x-1 transition-transform"></i>
                  </Button>
                  
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-gray-600" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-gray-900 px-2 text-gray-400">Or</span>
                    </div>
                  </div>
                  
                  <Button
                    variant="outline"
                    className="w-full border-gray-600 text-gray-300 hover:bg-gray-800 py-4 rounded-2xl"
                    onClick={() => setIsManualLogin(true)}
                    data-testid="button-manual-login"
                  >
                    Sign in with Test Credentials
                  </Button>
                </>
              ) : (
                <>
                  <form onSubmit={handleManualLogin} className="space-y-4">
                    <div>
                      <Label htmlFor="email" className="text-gray-300">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 bg-gray-800 border-gray-600 text-white"
                        placeholder="admin@ldplogistic.com"
                        data-testid="input-email"
                      />
                    </div>
                    <div>
                      <Label htmlFor="password" className="text-gray-300">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-1 bg-gray-800 border-gray-600 text-white"
                        placeholder="admin123"
                        data-testid="input-password"
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-semibold py-4 px-6 rounded-2xl"
                      disabled={isLoggingIn}
                      data-testid="button-submit"
                    >
                      {isLoggingIn ? 'Signing in...' : 'Sign in'}
                    </Button>
                  </form>
                  
                  <div className="text-xs text-gray-400 space-y-1">
                    <p>Test credentials:</p>
                    <p>Admin: admin@ldplogistic.com / admin123</p>
                    <p>User: user@test.com / user123</p>
                  </div>
                  
                  <Button
                    variant="ghost"
                    className="w-full text-gray-400 hover:text-gray-300"
                    onClick={() => {
                      setIsManualLogin(false);
                      setEmail("");
                      setPassword("");
                    }}
                    data-testid="button-back"
                  >
                    ← Back to Google Login
                  </Button>
                </>
              )}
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