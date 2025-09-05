import { useEffect, useState } from 'react';
import { useAuth } from "@/hooks/use-auth";
import { useLocation, useParams } from "wouter";
import { Button } from '@/components/ui/button';
import { ArrowLeft, Shield, ExternalLink, Lock, AlertCircle } from 'lucide-react';

export default function SecureViewer() {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();
  const params = useParams();
  const portalId = params.portalId;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [portalInfo, setPortalInfo] = useState<any>(null);
  const [accessUrl, setAccessUrl] = useState<string | null>(null);
  const [iframeError, setIframeError] = useState(false);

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
        setAccessUrl(data.url);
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
    if (accessUrl) {
      window.open(accessUrl, '_blank');
    }
  };

  // Detect if iframe fails to load
  useEffect(() => {
    if (accessUrl) {
      // Set a timeout to check if iframe loaded
      const timeout = setTimeout(() => {
        setIframeError(true);
      }, 5000); // Give it 5 seconds to load

      return () => clearTimeout(timeout);
    }
  }, [accessUrl]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-400">Loading secure portal...</p>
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
        <div className="flex items-center justify-between max-w-full mx-auto">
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
                {portalInfo?.name || 'Secure Portal'}
              </span>
              <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">
                Protected
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              onClick={handleOpenInNewTab}
              className="text-gray-400 hover:text-white border-gray-700"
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

      {/* Main Content - Embedded iframe */}
      <div className="flex-1 relative">
        {iframeError && (
          <div className="absolute inset-0 bg-gray-900/95 backdrop-blur-xl z-10 flex items-center justify-center">
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-8 max-w-2xl text-center">
              <AlertCircle className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-yellow-400 mb-3">
                Unable to Embed {portalInfo?.name}
              </h3>
              <p className="text-gray-300 mb-6">
                {portalInfo?.name} cannot be embedded directly due to security restrictions. 
                This is a security feature implemented by {portalInfo?.name} to protect user data.
              </p>
              <Button
                onClick={handleOpenInNewTab}
                className="bg-blue-600 hover:bg-blue-700 text-white"
                data-testid="button-open-new-tab"
              >
                <ExternalLink className="w-5 h-5 mr-2" />
                Open {portalInfo?.name} in New Tab
              </Button>
              <p className="text-xs text-gray-500 mt-4">
                The portal will open in a new tab where you can access it securely.
              </p>
            </div>
          </div>
        )}
        
        {accessUrl && (
          <iframe
            src={accessUrl}
            className="w-full h-full border-0"
            title={`${portalInfo?.name} Portal`}
            onLoad={() => setIframeError(false)}
            onError={() => setIframeError(true)}
            sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-modals allow-downloads allow-storage-access-by-user-activation"
            allow="clipboard-read; clipboard-write"
            data-testid="iframe-portal"
          />
        )}

        {/* Loading indicator for iframe */}
        {accessUrl && !iframeError && (
          <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center pointer-events-none transition-opacity duration-500">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-3"></div>
              <p className="text-gray-400 text-sm">Loading {portalInfo?.name}...</p>
            </div>
          </div>
        )}
      </div>

      {/* Footer with security notice */}
      <div className="bg-gray-900/80 backdrop-blur-xl border-t border-white/10 px-6 py-3">
        <div className="flex items-center justify-between max-w-full mx-auto">
          <div className="flex items-center space-x-6 text-xs text-gray-500">
            <div className="flex items-center">
              <Lock className="w-3 h-3 mr-1 text-green-400" />
              <span>Secure Connection</span>
            </div>
            <div className="flex items-center">
              <Shield className="w-3 h-3 mr-1 text-blue-400" />
              <span>URL Protected</span>
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Access logged for security purposes
          </div>
        </div>
      </div>
    </div>
  );
}