import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation, Link } from "wouter";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from "@/hooks/use-auth";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Portal } from '@/../../shared/schema';

export default function AdminPortals() {
  const [location, setLocation] = useLocation();
  const { logout } = useAuth();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isAddPortalOpen, setIsAddPortalOpen] = useState(false);
  const [editingPortal, setEditingPortal] = useState<Portal | null>(null);
  const [newPortal, setNewPortal] = useState({
    name: '',
    url: '',
    description: '',
    icon: 'fas fa-globe',
    category: 'General',
    status: 'active' as 'active' | 'inactive',
    requiresCustomUrl: false,
  });

  const handleNavigation = (path: string) => {
    setLocation(path);
  };

  // Fetch portals
  const { data: portals = [], isLoading } = useQuery<Portal[]>({
    queryKey: ['/api/admin/portals'],
  });

  // Create portal mutation
  const createPortalMutation = useMutation({
    mutationFn: async (portalData: typeof newPortal) => {
      return apiRequest('POST', '/api/admin/portals', portalData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/portals'] });
      setIsAddPortalOpen(false);
      setNewPortal({ name: '', url: '', description: '', icon: 'fas fa-globe', category: 'General', status: 'active', requiresCustomUrl: false });
      toast({
        title: "Portal created",
        description: "The new portal has been added successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to create portal",
      });
    },
  });

  // Update portal mutation
  const updatePortalMutation = useMutation({
    mutationFn: async ({ portalId, updates }: { portalId: string; updates: Partial<Portal> }) => {
      return apiRequest('PATCH', `/api/admin/portals/${portalId}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/portals'] });
      setEditingPortal(null);
      toast({
        title: "Portal updated",
        description: "Portal information has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to update portal",
      });
    },
  });

  // Delete portal mutation
  const deletePortalMutation = useMutation({
    mutationFn: async (portalId: string) => {
      return apiRequest('DELETE', `/api/admin/portals/${portalId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/portals'] });
      toast({
        title: "Portal deleted",
        description: "The portal has been removed from the system.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to delete portal",
      });
    },
  });

  const getStatusBadgeColor = (status: string) => {
    return status === 'active'
      ? 'bg-green-500/20 text-green-400 border-green-500/30'
      : 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  };

  const iconOptions = [
    { value: 'fas fa-globe', label: 'Globe', icon: 'fas fa-globe' },
    { value: 'fas fa-chart-line', label: 'Analytics', icon: 'fas fa-chart-line' },
    { value: 'fas fa-shopping-cart', label: 'E-commerce', icon: 'fas fa-shopping-cart' },
    { value: 'fas fa-users', label: 'HR', icon: 'fas fa-users' },
    { value: 'fas fa-cog', label: 'Settings', icon: 'fas fa-cog' },
    { value: 'fas fa-database', label: 'Database', icon: 'fas fa-database' },
    { value: 'fas fa-file-alt', label: 'Documents', icon: 'fas fa-file-alt' },
    { value: 'fas fa-envelope', label: 'Email', icon: 'fas fa-envelope' },
    { value: 'fas fa-calendar', label: 'Calendar', icon: 'fas fa-calendar' },
    { value: 'fas fa-tasks', label: 'Tasks', icon: 'fas fa-tasks' },
  ];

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
              className={`p-3 rounded-xl transition-all ${location === '/admin' ? 'bg-slate-700/50 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              onClick={() => handleNavigation('/admin')}
              data-testid="nav-dashboard"
            >
              <i className="fas fa-home text-xl"></i>
            </button>
            <button
              className={`p-3 rounded-xl transition-all ${location === '/admin/users' ? 'bg-slate-700/50 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              onClick={() => handleNavigation('/admin/users')}
              data-testid="nav-users"
            >
              <i className="fas fa-users text-xl"></i>
            </button>
            <button
              className={`p-3 rounded-xl transition-all ${location === '/admin/portals' ? 'bg-slate-700/50 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              onClick={() => handleNavigation('/admin/portals')}
              data-testid="nav-portals"
            >
              <i className="fas fa-globe text-xl"></i>
            </button>
            <button
              className={`p-3 rounded-xl transition-all ${location === '/admin/activity' ? 'bg-slate-700/50 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              onClick={() => handleNavigation('/admin/activity')}
              data-testid="nav-activity"
            >
              <i className="fas fa-history text-xl"></i>
            </button>
            <button
              className={`p-3 rounded-xl transition-all ${location === '/admin/webhook-logs' ? 'bg-slate-700/50 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              onClick={() => handleNavigation('/admin/webhook-logs')}
              data-testid="nav-webhook-logs"
            >
              <i className="fas fa-webhook text-xl"></i>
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
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                Portal Management
              </h1>
              <p className="text-gray-400 mt-2">Manage enterprise application portals</p>
            </div>
          
          <Dialog open={isAddPortalOpen} onOpenChange={setIsAddPortalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500">
                <i className="fas fa-plus-circle mr-2"></i>
                Add Portal
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border border-white/10 text-white">
              <DialogHeader>
                <DialogTitle>Create New Portal</DialogTitle>
                <DialogDescription className="text-gray-400">
                  Add a new enterprise application portal to the system.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Portal Name</Label>
                  <Input
                    id="name"
                    value={newPortal.name}
                    onChange={(e) => setNewPortal({ ...newPortal, name: e.target.value })}
                    className="bg-gray-800/50 border-gray-700 text-white"
                    placeholder="e.g., ERP System"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="url">Portal URL</Label>
                  <Input
                    id="url"
                    value={newPortal.url}
                    onChange={(e) => setNewPortal({ ...newPortal, url: e.target.value })}
                    className="bg-gray-800/50 border-gray-700 text-white"
                    placeholder="https://erp.example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newPortal.description}
                    onChange={(e) => setNewPortal({ ...newPortal, description: e.target.value })}
                    className="bg-gray-800/50 border-gray-700 text-white"
                    placeholder="Brief description of the portal..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="icon">Icon</Label>
                  <Select value={newPortal.icon} onValueChange={(value) => setNewPortal({ ...newPortal, icon: value })}>
                    <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      {iconOptions.map(option => (
                        <SelectItem key={option.value} value={option.value} className="text-white focus:bg-gray-800">
                          <div className="flex items-center space-x-2">
                            <i className={option.icon}></i>
                            <span>{option.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={newPortal.category} onValueChange={(value) => setNewPortal({ ...newPortal, category: value })}>
                    <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      <SelectItem value="Operations" className="text-white focus:bg-gray-800">Operations</SelectItem>
                      <SelectItem value="Finance" className="text-white focus:bg-gray-800">Finance</SelectItem>
                      <SelectItem value="HR" className="text-white focus:bg-gray-800">HR</SelectItem>
                      <SelectItem value="Marketing" className="text-white focus:bg-gray-800">Marketing</SelectItem>
                      <SelectItem value="Analytics" className="text-white focus:bg-gray-800">Analytics</SelectItem>
                      <SelectItem value="General" className="text-white focus:bg-gray-800">General</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={newPortal.status} onValueChange={(value: any) => setNewPortal({ ...newPortal, status: value })}>
                    <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      <SelectItem value="active" className="text-white focus:bg-gray-800">Active</SelectItem>
                      <SelectItem value="inactive" className="text-white focus:bg-gray-800">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="requiresCustomUrl"
                    checked={newPortal.requiresCustomUrl}
                    onChange={(e) => setNewPortal({ ...newPortal, requiresCustomUrl: e.target.checked })}
                    className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-700 rounded bg-gray-800"
                  />
                  <Label htmlFor="requiresCustomUrl" className="flex items-center gap-2 cursor-pointer">
                    Requires User-Specific URLs
                    <span className="text-xs text-gray-400">(e.g., Terminal 49)</span>
                  </Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddPortalOpen(false)} className="border-gray-700 text-gray-300">
                  Cancel
                </Button>
                <Button
                  onClick={() => createPortalMutation.mutate(newPortal)}
                  disabled={createPortalMutation.isPending}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500"
                >
                  {createPortalMutation.isPending ? 'Creating...' : 'Create Portal'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Portals Table */}
        <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <i className="fas fa-spinner fa-spin text-4xl text-purple-400"></i>
              <p className="mt-4 text-gray-400">Loading portals...</p>
            </div>
          ) : portals.length === 0 ? (
            <div className="text-center py-12">
              <i className="fas fa-globe text-6xl text-gray-600 mb-4"></i>
              <p className="text-gray-400">No portals found</p>
              <p className="text-gray-500 text-sm mt-2">Create your first portal to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-white/5">
                  <TableHead className="text-gray-400">Portal</TableHead>
                  <TableHead className="text-gray-400">Category</TableHead>
                  <TableHead className="text-gray-400">URL</TableHead>
                  <TableHead className="text-gray-400">Description</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">Created</TableHead>
                  <TableHead className="text-gray-400 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {portals.map((portal) => (
                  <TableRow key={portal.id} className="border-white/10 hover:bg-white/5">
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center">
                          <i className={`${portal.icon} text-purple-400`}></i>
                        </div>
                        <div>
                          <span className="font-medium">{portal.name}</span>
                          {portal.requiresCustomUrl && (
                            <div className="text-xs text-orange-400 mt-1">
                              <i className="fas fa-link mr-1"></i>
                              Custom URLs Required
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                        {portal.category || 'General'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <a href={portal.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300">
                        {portal.url}
                      </a>
                    </TableCell>
                    <TableCell className="text-gray-300 max-w-xs truncate">
                      {portal.description || '-'}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadgeColor(portal.status)}>
                        {portal.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-400">
                      {new Date(portal.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingPortal(portal)}
                          className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                        >
                          <i className="fas fa-edit"></i>
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete ${portal.name}?`)) {
                              deletePortalMutation.mutate(portal.id);
                            }
                          }}
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          data-testid={`button-delete-portal-${portal.id}`}
                        >
                          <i className="fas fa-trash"></i>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Edit Portal Dialog */}
        {editingPortal && (
          <Dialog open={!!editingPortal} onOpenChange={() => setEditingPortal(null)}>
            <DialogContent className="bg-gray-900 border border-white/10 text-white">
              <DialogHeader>
                <DialogTitle>Edit Portal: {editingPortal.name}</DialogTitle>
                <DialogDescription className="text-gray-400">
                  Update portal information
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Portal Name</Label>
                  <Input
                    value={editingPortal.name}
                    onChange={(e) => setEditingPortal({ ...editingPortal, name: e.target.value })}
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Portal URL</Label>
                  <Input
                    value={editingPortal.url}
                    onChange={(e) => setEditingPortal({ ...editingPortal, url: e.target.value })}
                    className="bg-gray-800/50 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={editingPortal.category || 'General'} onValueChange={(value) => setEditingPortal({ ...editingPortal, category: value })}>
                    <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      <SelectItem value="Operations" className="text-white focus:bg-gray-800">Operations</SelectItem>
                      <SelectItem value="Finance" className="text-white focus:bg-gray-800">Finance</SelectItem>
                      <SelectItem value="HR" className="text-white focus:bg-gray-800">HR</SelectItem>
                      <SelectItem value="Marketing" className="text-white focus:bg-gray-800">Marketing</SelectItem>
                      <SelectItem value="Analytics" className="text-white focus:bg-gray-800">Analytics</SelectItem>
                      <SelectItem value="General" className="text-white focus:bg-gray-800">General</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={editingPortal.description || ''}
                    onChange={(e) => setEditingPortal({ ...editingPortal, description: e.target.value })}
                    className="bg-gray-800/50 border-gray-700 text-white"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={editingPortal.status}
                    onValueChange={(value: any) => setEditingPortal({ ...editingPortal, status: value })}
                  >
                    <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      <SelectItem value="active" className="text-white focus:bg-gray-800">Active</SelectItem>
                      <SelectItem value="inactive" className="text-white focus:bg-gray-800">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setEditingPortal(null)}
                  className="border-gray-700 text-gray-300"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => updatePortalMutation.mutate({
                    portalId: editingPortal.id,
                    updates: {
                      name: editingPortal.name,
                      url: editingPortal.url,
                      description: editingPortal.description,
                      status: editingPortal.status,
                    },
                  })}
                  disabled={updatePortalMutation.isPending}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500"
                >
                  {updatePortalMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
        </div>
      </div>
    </div>
  );
}