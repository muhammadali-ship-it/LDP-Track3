import { useState, useEffect } from 'react';
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { queryClient, apiRequest } from '@/lib/queryClient';
import { User, Portal } from '@/../../shared/schema';
import { ChevronLeft, Save, Shield, Globe, Link, AlertCircle, Eye, EyeOff } from 'lucide-react';

interface PortalAccess {
  portalId: string;
  portal: Portal;
  customUrl?: string | null;
  maskUrl?: boolean;
}

export default function UserPermissionsEnhanced() {
  const params = useParams();
  const userId = params.id;
  const [location, setLocation] = useLocation();
  const { logout } = useAuth();
  const { toast } = useToast();
  const [portalAccess, setPortalAccess] = useState<Map<string, { enabled: boolean; customUrl: string; maskUrl: boolean }>>(new Map());
  
  const handleNavigation = (path: string) => {
    setLocation(path);
  };

  // Fetch user details
  const { data: users = [], isLoading: isLoadingUser } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
  });
  
  const user = users.find(u => u.id === userId);

  // Fetch all portals
  const { data: portals = [], isLoading: isLoadingPortals } = useQuery<Portal[]>({
    queryKey: ['/api/admin/portals'],
  });

  // Fetch user's current portal permissions with custom URLs
  const { data: userPortalAccess = [], isLoading: isLoadingPermissions } = useQuery<PortalAccess[]>({
    queryKey: [`/api/admin/users/${userId}/portals`],
    enabled: !!userId,
  });

  // Initialize portal access when data loads
  useEffect(() => {
    const newAccess = new Map<string, { enabled: boolean; customUrl: string; maskUrl: boolean }>();
    
    // Initialize all portals as disabled
    portals.forEach(portal => {
      newAccess.set(portal.id, { 
        enabled: false, 
        customUrl: '',
        maskUrl: false 
      });
    });
    
    // Enable portals the user has access to and set custom URLs and mask settings
    userPortalAccess.forEach(access => {
      newAccess.set(access.portalId, {
        enabled: true,
        customUrl: access.customUrl || '',
        maskUrl: access.maskUrl || false
      });
    });
    
    setPortalAccess(newAccess);
  }, [portals, userPortalAccess]);

  // Update permissions mutation
  const updatePermissionsMutation = useMutation({
    mutationFn: async () => {
      const portalAccessArray = Array.from(portalAccess.entries())
        .filter(([_, access]) => access.enabled)
        .map(([portalId, access]) => ({
          portalId,
          customUrl: access.customUrl || null,
          maskUrl: access.maskUrl
        }));
      
      return apiRequest('PUT', `/api/admin/users/${userId}/portals`, { 
        portalAccess: portalAccessArray 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/admin/users/${userId}/portals`] });
      toast({
        title: "Permissions Updated",
        description: "User portal permissions and custom URLs have been saved successfully.",
      });
      setLocation('/admin/users');
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to update permissions",
      });
    },
  });

  const handleCheckboxChange = (portalId: string, checked: boolean) => {
    const newAccess = new Map(portalAccess);
    const current = newAccess.get(portalId) || { enabled: false, customUrl: '', maskUrl: false };
    newAccess.set(portalId, { ...current, enabled: checked });
    setPortalAccess(newAccess);
  };
  
  const handleUrlChange = (portalId: string, url: string) => {
    const newAccess = new Map(portalAccess);
    const current = newAccess.get(portalId) || { enabled: false, customUrl: '', maskUrl: false };
    newAccess.set(portalId, { ...current, customUrl: url });
    setPortalAccess(newAccess);
  };

  const handleMaskToggle = async (portalId: string) => {
    if (!userId) return;
    
    const newAccess = new Map(portalAccess);
    const current = newAccess.get(portalId) || { enabled: false, customUrl: '', maskUrl: false };
    const newMaskValue = !current.maskUrl;
    
    // Update local state optimistically
    newAccess.set(portalId, { ...current, maskUrl: newMaskValue });
    setPortalAccess(newAccess);
    
    // Update on the server
    try {
      await apiRequest('PUT', `/api/admin/users/${userId}/portals/${portalId}/mask`, {
        maskUrl: newMaskValue
      });
      
      toast({
        title: newMaskValue ? "URL Masked" : "URL Unmasked",
        description: `URL for this portal will ${newMaskValue ? 'be hidden' : 'be visible'} to the user.`,
      });
    } catch (error: any) {
      // Revert on error
      newAccess.set(portalId, current);
      setPortalAccess(newAccess);
      
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to update mask status",
      });
    }
  };

  const handleSavePermissions = () => {
    // Validate URLs before saving
    let hasError = false;
    portalAccess.forEach((access, portalId) => {
      const portal = portals.find(p => p.id === portalId);
      if (access.enabled && portal?.requiresCustomUrl && !access.customUrl) {
        toast({
          variant: "destructive",
          title: "Missing Required URL",
          description: `${portal.name} requires a custom URL for this user.`,
        });
        hasError = true;
      }
      
      if (access.customUrl) {
        try {
          new URL(access.customUrl);
        } catch {
          toast({
            variant: "destructive",
            title: "Invalid URL",
            description: `Invalid URL format for ${portal?.name}: ${access.customUrl}`,
          });
          hasError = true;
        }
      }
    });
    
    if (!hasError) {
      updatePermissionsMutation.mutate();
    }
  };

  const isLoading = isLoadingUser || isLoadingPortals || isLoadingPermissions;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Sidebar Navigation */}
      <div className="fixed left-0 top-0 h-full w-20 bg-slate-900/80 backdrop-blur-xl border-r border-slate-700/50 z-50">
        <div className="flex flex-col items-center py-6 space-y-8">
          {/* Logo */}
          <div className="bg-gradient-to-br from-green-400 to-emerald-600 rounded-2xl p-3 shadow-lg shadow-green-500/20">
            <i className="fas fa-compass text-white text-xl"></i>
          </div>
          
          {/* Navigation Icons */}
          <div className="flex flex-col space-y-4">
            <button
              className="p-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
              onClick={() => handleNavigation('/admin')}
              data-testid="nav-dashboard"
            >
              <i className="fas fa-home text-xl"></i>
            </button>
            <button
              className="p-3 rounded-xl bg-slate-700/50 text-green-400 transition-all"
              onClick={() => handleNavigation('/admin/users')}
              data-testid="nav-users"
            >
              <i className="fas fa-users text-xl"></i>
            </button>
            <button
              className="p-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
              onClick={() => handleNavigation('/admin/portals')}
              data-testid="nav-portals"
            >
              <i className="fas fa-globe text-xl"></i>
            </button>
          </div>
          
          {/* Bottom Icons */}
          <div className="mt-auto flex flex-col space-y-4 pb-6">
            <button
              className="p-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
              onClick={() => logout()}
              data-testid="nav-logout"
            >
              <i className="fas fa-sign-out-alt text-xl"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="ml-20 p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button
              variant="ghost"
              onClick={() => setLocation('/admin/users')}
              className="text-gray-400 hover:text-white"
            >
              <ChevronLeft className="w-5 h-5 mr-1" />
              Back to Users
            </Button>
          </div>

          {/* User Info */}
          {user && (
            <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-6 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <img
                    src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=ffffff`}
                    alt={user.name}
                    className="w-16 h-16 rounded-full"
                  />
                  <div>
                    <h2 className="text-2xl font-bold">{user.name}</h2>
                    <p className="text-gray-400">{user.email}</p>

                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={
                    user.role === 'admin' 
                      ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' 
                      : user.role === 'manager'
                      ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                      : 'bg-gray-500/20 text-gray-400 border-gray-500/30'
                  }>
                    {user.role}
                  </Badge>
                  <Badge className={
                    user.status === 'active'
                      ? 'bg-green-500/20 text-green-400 border-green-500/30'
                      : user.status === 'pending'
                      ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                      : 'bg-gray-500/20 text-gray-400 border-gray-500/30'
                  }>
                    {user.status}
                  </Badge>
                </div>
              </div>
            </div>
          )}

          {/* Portal Permissions with Custom URLs */}
          <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  <Shield className="w-5 h-5 text-purple-400" />
                  Portal Access Permissions & Custom URLs
                </h3>
                <p className="text-gray-400 text-sm mt-1">
                  Configure portal access and set user-specific URLs for services like Terminal 49
                </p>
              </div>
              <Button
                onClick={handleSavePermissions}
                disabled={updatePermissionsMutation.isPending || isLoading}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500"
              >
                <Save className="w-4 h-4 mr-2" />
                {updatePermissionsMutation.isPending ? 'Saving...' : 'Save Permissions'}
              </Button>
            </div>

            {isLoading ? (
              <div className="text-center py-12">
                <i className="fas fa-spinner fa-spin text-4xl text-purple-400"></i>
                <p className="mt-4 text-gray-400">Loading permissions...</p>
              </div>
            ) : portals.length === 0 ? (
              <div className="text-center py-12">
                <Globe className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No portals available</p>
              </div>
            ) : (
              <div className="space-y-4">
                {portals.map((portal) => {
                  const access = portalAccess.get(portal.id) || { enabled: false, customUrl: '', maskUrl: false };
                  return (
                    <div
                      key={portal.id}
                      className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 hover:bg-gray-800/70 transition-colors"
                    >
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          id={portal.id}
                          checked={access.enabled}
                          onCheckedChange={(checked) => 
                            handleCheckboxChange(portal.id, checked as boolean)
                          }
                          className="mt-1 border-gray-600 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                        />
                        <div className="flex-1">
                          <label
                            htmlFor={portal.id}
                            className="cursor-pointer"
                          >
                            <div className="flex items-center gap-3 mb-2">
                              <div className="p-2 bg-gray-700/50 rounded-lg">
                                <i className={`${portal.icon || 'fas fa-globe'} text-purple-400`}></i>
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-white flex items-center gap-2">
                                  {portal.name}
                                  {portal.requiresCustomUrl && (
                                    <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-xs">
                                      Custom URL Required
                                    </Badge>
                                  )}
                                </p>
                                {portal.description && (
                                  <p className="text-sm text-gray-400">{portal.description}</p>
                                )}
                              </div>
                              <Badge className={
                                portal.status === 'active'
                                  ? 'bg-green-500/20 text-green-400 border-green-500/30'
                                  : 'bg-gray-500/20 text-gray-400 border-gray-500/30'
                              }>
                                {portal.status}
                              </Badge>
                            </div>
                          </label>
                          
                          {/* Custom URL Input */}
                          {access.enabled && (
                            <div className="mt-3 ml-11">
                              <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-2">
                                  <Link className="w-4 h-4 text-gray-400" />
                                  <Label className="text-sm text-gray-400">
                                    {portal.requiresCustomUrl ? 'Custom URL (Required)' : 'Custom URL (Optional)'}
                                  </Label>
                                  {portal.requiresCustomUrl && (
                                    <AlertCircle className="w-4 h-4 text-orange-400" />
                                  )}
                                </div>
                                {/* URL Masking Toggle */}
                                {(access.customUrl || portal.url) && (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleMaskToggle(portal.id)}
                                    className="text-xs flex items-center gap-1 px-2 py-1"
                                    data-testid={`button-mask-${portal.id}`}
                                  >
                                    {access.maskUrl ? (
                                      <>
                                        <EyeOff className="w-3 h-3" />
                                        <span>URL Hidden</span>
                                      </>
                                    ) : (
                                      <>
                                        <Eye className="w-3 h-3" />
                                        <span>URL Visible</span>
                                      </>
                                    )}
                                  </Button>
                                )}
                              </div>
                              <Input
                                type="url"
                                placeholder={portal.requiresCustomUrl 
                                  ? `https://terminal49.com/user-dashboard-${user?.email?.split('@')[0]}`
                                  : `Leave empty to use default URL: ${portal.url}`
                                }
                                value={access.customUrl}
                                onChange={(e) => handleUrlChange(portal.id, e.target.value)}
                                className="bg-gray-900/50 border-gray-600 text-white placeholder-gray-500"
                              />
                              {access.maskUrl && (
                                <div className="flex items-center gap-2 mt-2 p-2 bg-blue-500/10 border border-blue-500/30 rounded-md">
                                  <EyeOff className="w-3 h-3 text-blue-400" />
                                  <p className="text-xs text-blue-400">
                                    URL will be hidden from the user. Access will be through a secure viewer.
                                  </p>
                                </div>
                              )}
                              {!portal.requiresCustomUrl && !access.maskUrl && (
                                <p className="text-xs text-gray-500 mt-1">
                                  Default: {portal.url}
                                </p>
                              )}
                              {portal.name === 'Terminal 49' && (
                                <p className="text-xs text-blue-400 mt-1">
                                  💡 Tip: Get the user's Terminal 49 dashboard URL from their account settings
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Summary */}
            <div className="mt-6 pt-6 border-t border-gray-700">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-400">
                  {Array.from(portalAccess.values()).filter(a => a.enabled).length} of {portals.length} portals selected
                </p>
                <p className="text-sm text-gray-400">
                  {Array.from(portalAccess.values()).filter(a => a.customUrl).length} custom URLs configured
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}