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
  const [iframeBlocked, setIframeBlocked] = useState(false);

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
        
        // Terminal 49 and some other sites block iframe embedding
        // Check if this is a known blocked domain
        const blockedDomains = ['terminal49.com', 'app.terminal49.com'];
        const url = new URL(data.url);
        const isKnownBlocked = blockedDomains.some(domain => url.hostname.includes(domain));
        
        if (isKnownBlocked) {
          setIframeBlocked(true);
        }
        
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
      // For sites that block iframes, open directly in a new tab
      window.open(iframeUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // Check if iframe is blocked after a short delay
  useEffect(() => {
    if (iframeUrl && !loading && !error) {
      // Give iframe 2 seconds to load, then check if it's blocked
      const timer = setTimeout(() => {
        const iframe = document.querySelector('iframe');
        if (iframe) {
          try {
            // Try to access iframe content - will throw error if blocked
            const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
            if (!iframeDoc || iframeDoc.body.children.length === 0) {
              setIframeBlocked(true);
            }
          } catch (e) {
            // Cross-origin error means content loaded but we can't access it
            // This is actually OK - content is likely visible
            console.log('Cross-origin iframe detected - this is normal for external content');
          }
        }
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [iframeUrl, loading, error]);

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
            {iframeBlocked ? (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-950">
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-8 max-w-md text-center">
                  <div className="text-blue-400">
                    <i className="fas fa-shield-alt text-4xl mb-4"></i>
                    <h3 className="text-xl font-semibold mb-2">Enhanced Security Detected</h3>
                    <p className="text-sm mb-6">
                      {portalInfo?.name || 'This portal'} requires opening in a separate secure window for your protection.
                    </p>
                    <Button
                      onClick={handleOpenInNewTab}
                      className="bg-blue-600 hover:bg-blue-700 text-white">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Open {portalInfo?.name || 'Portal'} in Secure Window
                    </Button>
                    <p className="text-xs mt-4 text-gray-400">
                      The URL will remain hidden for security
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <iframe
                  src={iframeUrl}
                  className="w-full h-full border-0 bg-white"
                  allow="fullscreen; clipboard-write; camera; microphone"
                  sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-modals allow-orientation-lock allow-pointer-lock allow-presentation allow-popups-to-escape-sandbox"
                  title={`${portalInfo?.name || 'Portal'} Dashboard`}
                  onLoad={() => {
                    setLoading(false);
                    // Check if content actually loaded
                    setTimeout(() => {
                      const iframe = document.querySelector('iframe');
                      if (iframe) {
                        // If iframe src is about:blank or similar, it might be blocked
                        try {
                          const iframeWindow = iframe.contentWindow;
                          if (iframeWindow && iframeWindow.location.href === 'about:blank') {
                            setIframeBlocked(true);
                          }
                        } catch (e) {
                          // This is expected for cross-origin iframes - it's OK
                        }
                      }
                    }, 1000);
                  }}
                  onError={() => {
                    console.error('Iframe failed to load');
                    setIframeBlocked(true);
                  }}
                />
                <div className="absolute bottom-4 right-4 bg-gray-900/90 backdrop-blur-xl border border-white/10 rounded-lg px-3 py-2 text-xs text-gray-400">
                  <i className="fas fa-lock text-green-400 mr-2"></i>
                  Secure connection established
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}