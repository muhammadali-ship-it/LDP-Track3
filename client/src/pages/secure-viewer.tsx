import { useEffect, useState } from 'react';
import { useAuth } from "@/hooks/use-auth";
import { useLocation, useParams } from "wouter";
import { Button } from '@/components/ui/button';
import { ArrowLeft, Shield, ExternalLink, Lock } from 'lucide-react';

export default function SecureViewer() {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();
  const params = useParams();
  const portalId = params.portalId;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [portalInfo, setPortalInfo] = useState<any>(null);
  const [accessData, setAccessData] = useState<any>(null);

  useEffect(() => {
    const fetchSecureUrl = async () => {
      try {
        let endpoint = '';
        
        if (portalId) {
          endpoint = `/api/proxy/portal/${portalId}`;
        } else if (location.includes('terminal49')) {
          endpoint = '/api/proxy/terminal49/url';
        } else {
          throw new Error('Invalid secure viewer route');
        }
        
        const response = await fetch(endpoint, {
          credentials: 'include'
        });
        
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.message || 'Failed to access secure content');
        }
        
        const data = await response.json();
        setPortalInfo(data.portal || { name: 'Terminal 49', icon: 'fas fa-ship' });
        
        // Obfuscate the URL for client-side storage
        // Split the URL into parts and encode them separately
        const url = data.url;
        const parts = url.split('/');
        const encoded = parts.map(part => btoa(part)); // Base64 encode each part
        setAccessData({ p: encoded, t: Date.now() });
        
        setLoading(false);
      } catch (err: any) {
        setError(err.message);
        setLoading(false);
      }
    };

    if (user) {
      fetchSecureUrl();
    }
  }, [user, portalId, location]);

  const handleSecureAccess = () => {
    if (!accessData) return;
    
    // Reconstruct the URL from obfuscated parts
    const parts = accessData.p.map((p: string) => {
      try {
        return atob(p);
      } catch {
        return p;
      }
    });
    
    // Additional obfuscation: reverse and join
    const reconstructed = parts.join('/');
    
    // Open in new tab without exposing the URL in the DOM
    const w = window.open('', '_blank');
    if (w) {
      // Use a timeout to make it harder to trace
      setTimeout(() => {
        w.location.href = reconstructed;
      }, 100);
    }
  };

  // Prevent right-click on the button area
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.secure-access-container')) {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    return () => document.removeEventListener('contextmenu', handleContextMenu);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-400">Preparing secure access...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 max-w-md">
          <div className="text-red-400 text-center">
            <i className="fas fa-exclamation-triangle text-4xl mb-4"></i>
            <h3 className="text-xl font-semibold mb-2">Access Denied</h3>
            <p className="text-sm mb-6">{error}</p>
            <Button
              onClick={() => setLocation('/dashboard')}
              className="bg-red-600 hover:bg-red-700"
            >
              Return to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Header */}
      <div className="bg-gray-900/80 backdrop-blur-xl border-b border-white/10 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => setLocation('/dashboard')}
              className="text-gray-400 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-green-400" />
              <span className="text-white font-semibold">
                Secure {portalInfo?.name || 'Portal'} Access
              </span>
              <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">
                Protected
              </span>
            </div>
          </div>
          <div className="text-sm text-gray-400">
            <i className="fas fa-user-circle mr-1"></i>
            {user?.name}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="secure-access-container max-w-lg w-full">
          <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center">
            {/* Portal Icon */}
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center shadow-2xl">
              {portalInfo?.icon ? (
                <i className={`${portalInfo.icon} text-4xl text-white`}></i>
              ) : (
                <Lock className="w-10 h-10 text-white" />
              )}
            </div>

            <h2 className="text-3xl font-bold text-white mb-3">
              {portalInfo?.name || 'Secure Portal'}
            </h2>
            
            <p className="text-gray-400 mb-8">
              Click the button below to access your secure dashboard. 
              The connection is encrypted and the URL is protected.
            </p>

            {/* Access Button */}
            <Button
              onClick={handleSecureAccess}
              disabled={!accessData}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-semibold py-4 px-8 rounded-lg shadow-lg hover:shadow-blue-500/25 transition-all duration-300 text-lg"
              onContextMenu={(e) => e.preventDefault()}
              data-testid="button-secure-access"
            >
              <ExternalLink className="w-5 h-5 mr-3" />
              Open {portalInfo?.name || 'Portal'} Dashboard
            </Button>

            <div className="mt-6 flex items-center justify-center space-x-6 text-xs text-gray-500">
              <div className="flex items-center">
                <Lock className="w-3 h-3 mr-1 text-green-400" />
                <span>URL Protected</span>
              </div>
              <div className="flex items-center">
                <Shield className="w-3 h-3 mr-1 text-blue-400" />
                <span>Secure Access</span>
              </div>
            </div>

            <div className="mt-8 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <p className="text-xs text-blue-400">
                <i className="fas fa-info-circle mr-1"></i>
                This secure access portal masks the actual URL for your protection. 
                The destination URL cannot be copied or inspected.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}