import { useEffect, useState } from 'react';
import { useAuth } from "@/hooks/use-auth";
import { useLocation, useParams } from "wouter";
import { Button } from '@/components/ui/button';
import { ArrowLeft, Shield, Loader2, ExternalLink } from 'lucide-react';

export default function SecureViewer() {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();
  const params = useParams();
  const portalId = params.portalId;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);
  const [portalInfo, setPortalInfo] = useState<any>(null);

  useEffect(() => {
    // Fetch the secure URL from our backend
    const fetchSecureUrl = async () => {
      try {
        let endpoint = '';
        
        // Check if it's a specific portal ID or legacy Terminal 49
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
        setIframeUrl(data.url);
        setPortalInfo(data.portal || { name: 'Terminal 49', icon: 'fas fa-ship' });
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

  const handleOpenInNewTab = () => {
    if (iframeUrl) {
      // Open in new tab with special handling to mask URL
      const newWindow = window.open('about:blank', '_blank');
      if (newWindow) {
        newWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>${portalInfo?.name || 'Portal'} - Secure Access</title>
              <style>
                body { margin: 0; padding: 0; overflow: hidden; }
                iframe { width: 100vw; height: 100vh; border: none; }
              </style>
            </head>
            <body>
              <iframe src="${iframeUrl}" allow="fullscreen"></iframe>
            </body>
          </html>
        `);
        newWindow.document.close();
      }
    }
  };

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
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              onClick={handleOpenInNewTab}
              disabled={!iframeUrl || loading}
              className="border-gray-700 text-gray-300 hover:text-white"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Open in New Tab
            </Button>
            <div className="text-sm text-gray-400">
              <i className="fas fa-user-circle mr-1"></i>
              {user?.name}
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 relative bg-gray-950">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-950">
            <div className="text-center">
              <Loader2 className="w-12 h-12 text-purple-400 animate-spin mx-auto mb-4" />
              <p className="text-gray-400">Loading secure content...</p>
              <p className="text-xs text-gray-500 mt-2">Establishing encrypted connection</p>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-950">
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 max-w-md">
              <div className="text-red-400 text-center">
                <i className="fas fa-exclamation-triangle text-4xl mb-4"></i>
                <h3 className="text-xl font-semibold mb-2">Access Denied</h3>
                <p className="text-sm">{error}</p>
                <Button
                  onClick={() => setLocation('/dashboard')}
                  className="mt-6 bg-red-600 hover:bg-red-700"
                >
                  Return to Dashboard
                </Button>
              </div>
            </div>
          </div>
        )}

        {iframeUrl && !loading && !error && (
          <>
            <iframe
              src={iframeUrl}
              className="w-full h-full border-0"
              allow="fullscreen"
              title={`${portalInfo?.name || 'Portal'} Dashboard`}
              onLoad={() => setLoading(false)}
            />
            <div className="absolute bottom-4 right-4 bg-gray-900/90 backdrop-blur-xl border border-white/10 rounded-lg px-3 py-2 text-xs text-gray-400">
              <i className="fas fa-lock text-green-400 mr-2"></i>
              Secure connection established
            </div>
          </>
        )}
      </div>
    </div>
  );
}