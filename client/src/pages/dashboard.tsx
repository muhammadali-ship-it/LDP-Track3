import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import type { Portal } from "@shared/schema";
import { Globe, Home, LogOut, Compass, ExternalLink, Shield, Activity, Download, RefreshCw } from "lucide-react";
import { useState } from "react";

interface PortalWithProxy extends Portal {
  isSecureProxy?: boolean;
  maskUrl?: boolean;
  portalId?: string;
  isLegacyTerminal49?: boolean;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [isDownloading, setIsDownloading] = useState(false);
  const queryClient = useQueryClient();

  const { data: portals = [], isLoading } = useQuery<PortalWithProxy[]>({
    queryKey: ['/api/user/portals'],
    enabled: !!user,
  });

  const handleOpenPortal = (portal: PortalWithProxy) => {
    // Check if URL is masked and should use secure proxy
    if (portal.maskUrl && portal.portalId) {
      // For masked portals, open secure viewer with portal ID
      setLocation(`/secure-viewer/portal/${portal.portalId}`);
    } else if (portal.isLegacyTerminal49) {
      // Legacy Terminal 49 handling
      setLocation(`/secure-viewer/terminal49`);
    } else if (portal.isSecureProxy) {
      // Other secure proxy portals
      setLocation(`/secure-viewer/portal/${portal.id}`);
    } else {
      // Regular portal - open directly
      window.open(portal.url, '_blank', 'noopener,noreferrer');
    }
  };
  
  const handleNavigation = (path: string) => {
    setLocation(path);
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
      
      // Show success message and refresh dashboard data
      console.log('Fresh CSV file created successfully');
      alert(`Fresh CSV file created successfully: ${result.filename}`);
      
      // Refresh all relevant data after CSV is created
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
        queryClient.refetchQueries({ queryKey: ['/api/shipments'] });
      }, 2000); // Wait 2 seconds to ensure the new CSV file is ready
      
    } catch (error) {
      console.error('CSV creation failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      alert(`Failed to create fresh CSV file: ${errorMessage}`);
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-8">
          <i className="fas fa-spinner animate-spin text-purple-400 text-2xl"></i>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Sidebar Navigation */}
      <div className="fixed left-0 top-0 h-full w-20 bg-slate-900/80 backdrop-blur-xl border-r border-slate-700/50 z-50">
        <div className="flex flex-col items-center py-6 space-y-8">
          {/* Logo */}
          <div className="bg-gradient-to-br from-purple-400 to-blue-600 rounded-2xl p-3 shadow-lg shadow-purple-500/20">
            <Compass className="w-6 h-6 text-white" />
          </div>
          
          {/* Navigation Icons */}
          <div className="flex flex-col space-y-4">
            <button
              className={`p-3 rounded-xl transition-all ${location === '/dashboard' ? 'bg-slate-700/50 text-purple-400' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              onClick={() => handleNavigation('/dashboard')}
              data-testid="nav-dashboard"
            >
              <Home className="w-5 h-5" />
            </button>
            <button
              className={`p-3 rounded-xl transition-all ${location === '/container-tracking' ? 'bg-slate-700/50 text-purple-400' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              onClick={() => handleNavigation('/container-tracking')}
              data-testid="nav-container-tracking"
            >
              <i className="fas fa-shipping-fast text-xl"></i>
            </button>
            <button
              className="p-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
              onClick={() => handleNavigation('/dashboard')}
              data-testid="nav-portals"
            >
              <Globe className="w-5 h-5" />
            </button>
          </div>
          
          {/* Bottom Icons */}
          <div className="mt-auto flex flex-col space-y-4 pb-6">
            <button
              className="p-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
              onClick={() => logout()}
              data-testid="nav-logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-20 p-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-2">
                  Welcome back, <span data-testid="text-welcome-name">{user?.name?.split(' ')[0]}</span>!
                </h1>
                <p className="text-gray-400">Access your authorized enterprise applications</p>
              </div>
              <Button 
                onClick={handleDownloadFreshData}
                disabled={isDownloading}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:shadow-emerald-500/25 transition-all duration-300"
                data-testid="button-download-fresh"
              >
                {isDownloading ? (
                  <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                ) : (
                  <Download className="w-5 h-5 mr-2" />
                )}
                {isDownloading ? 'Creating Fresh Data...' : 'Get Fresh CSV'}
              </Button>
            </div>
          </div>

          {/* Portal Access Grid */}
          {portals.length === 0 ? (
            <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-12 text-center">
              <div className="bg-gray-800/50 rounded-full p-8 w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                <Globe className="w-10 h-10 text-gray-500" />
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-gray-300">No Portals Available</h3>
              <p className="text-gray-400 text-lg max-w-md mx-auto">You don't have access to any portals yet. Contact your administrator for access to enterprise applications.</p>
            </div>
          ) : (
            <>
              {/* Portal Stats */}
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 mb-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-white">Available Applications</h3>
                    <p className="text-sm text-gray-400">Access your authorized enterprise portals</p>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg px-4 py-2 border border-white/10">
                    <span className="text-purple-400 font-semibold text-xl" data-testid="text-portal-count">{portals.length}</span>
                    <span className="text-gray-400 text-sm ml-1">portals</span>
                  </div>
                </div>
              </div>

              {/* Portal Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {portals.map((portal, index) => (
                  <div 
                    key={portal.id} 
                    className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 hover:bg-gray-900/70 transition-all duration-300 transform hover:-translate-y-1 group" 
                    data-testid={`card-portal-${portal.id}`}
                  >
                    <div className="flex items-start justify-between mb-6">
                      <div className="bg-gray-800/50 rounded-xl p-3 group-hover:bg-purple-500/10 transition-all">
                        <i className={`${portal.icon} text-purple-400 text-2xl group-hover:scale-110 transition-transform`}></i>
                      </div>
                      <Badge 
                        className={
                          portal.status === 'active'
                            ? 'bg-green-500/20 text-green-400 border-green-500/30'
                            : 'bg-gray-500/20 text-gray-400 border-gray-500/30'
                        }
                        data-testid={`status-portal-${portal.id}`}
                      >
                        {portal.status}
                      </Badge>
                    </div>
                    
                    <div className="mb-6">
                      <h3 className="text-xl font-bold mb-2 text-white group-hover:text-purple-400 transition-colors" data-testid={`text-portal-name-${portal.id}`}>
                        {portal.name}
                      </h3>
                      <p className="text-gray-400 text-sm leading-relaxed" data-testid={`text-portal-description-${portal.id}`}>
                        {portal.description}
                      </p>
                    </div>
                    
                    <Button
                      className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold py-2 px-4 rounded-lg shadow-lg hover:shadow-purple-500/25 transition-all duration-300 flex items-center justify-center space-x-2 group"
                      onClick={() => handleOpenPortal(portal)}
                      data-testid={`button-access-portal-${portal.id}`}
                      title={portal.maskUrl ? 'Secure Portal Access - URL Hidden' : portal.isSecureProxy ? 'Secure Terminal 49 Access' : portal.url}
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>
                        {portal.maskUrl || portal.isSecureProxy ? (
                          <>
                            <i className="fas fa-lock mr-1"></i>
                            Secure Access
                          </>
                        ) : 'Launch Application'}
                      </span>
                    </Button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Quick Stats */}
          {portals.length > 0 && (
            <div className="mt-12 grid md:grid-cols-4 gap-6">
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 text-center">
                <div className="flex items-center justify-center mb-3">
                  <Shield className="w-8 h-8 text-purple-400" />
                </div>
                <div className="text-2xl font-bold text-purple-400 mb-1" data-testid="text-accessible-portals">{portals.length}</div>
                <div className="text-sm text-gray-400">Accessible Portals</div>
              </div>
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 text-center">
                <div className="flex items-center justify-center mb-3">
                  <Activity className="w-8 h-8 text-green-400" />
                </div>
                <div className="text-2xl font-bold text-green-400 mb-1" data-testid="text-last-login">Today</div>
                <div className="text-sm text-gray-400">Last Login</div>
              </div>
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 text-center">
                <div className="flex items-center justify-center mb-3">
                  <i className="fas fa-user-circle text-3xl text-blue-400"></i>
                </div>
                <div className="text-2xl font-bold text-blue-400 mb-1 capitalize" data-testid="text-user-role">{user?.role}</div>
                <div className="text-sm text-gray-400">Account Role</div>
              </div>
              <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 text-center">
                <div className="flex items-center justify-center mb-3">
                  <i className="fas fa-check-circle text-3xl text-emerald-400"></i>
                </div>
                <div className="text-2xl font-bold text-emerald-400 mb-1">Active</div>
                <div className="text-sm text-gray-400">Account Status</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
