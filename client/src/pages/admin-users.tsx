import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation, Link } from "wouter";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { User } from '@/../../shared/schema';

interface UserWithAccess extends User {
  portals?: { id: string; name: string }[];
}

export default function AdminUsers() {
  const [location, setLocation] = useLocation();
  const { logout } = useAuth();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserWithAccess | null>(null);
  const [newUser, setNewUser] = useState({
    email: '',
    name: '',
    role: 'user' as 'admin' | 'user' | 'manager',
    status: 'pending' as 'active' | 'pending' | 'disabled',
  });

  const handleNavigation = (path: string) => {
    setLocation(path);
  };

  // Fetch users
  const { data: users = [], isLoading } = useQuery<UserWithAccess[]>({
    queryKey: ['/api/admin/users'],
  });

  // Fetch portals for assignment
  const { data: portals = [] } = useQuery<{ id: string; name: string }[]>({
    queryKey: ['/api/admin/portals'],
  });

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: async (userData: typeof newUser) => {
      return apiRequest('POST', '/api/admin/users', userData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setIsAddUserOpen(false);
      setNewUser({ email: '', name: '', role: 'user', status: 'pending' });
      toast({
        title: "User created",
        description: "The new user has been created successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to create user",
      });
    },
  });

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, updates }: { userId: string; updates: Partial<User> }) => {
      return apiRequest('PATCH', `/api/admin/users/${userId}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setEditingUser(null);
      toast({
        title: "User updated",
        description: "User information has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to update user",
      });
    },
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      return apiRequest('DELETE', `/api/admin/users/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: "User deleted",
        description: "The user has been removed from the system.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to delete user",
      });
    },
  });

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'manager':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default:
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'disabled':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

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
                User Management
              </h1>
              <p className="text-gray-400 mt-2">Manage system users and their access permissions</p>
            </div>
          
          <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500">
                <i className="fas fa-user-plus mr-2"></i>
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border border-white/10 text-white">
              <DialogHeader>
                <DialogTitle>Create New User</DialogTitle>
                <DialogDescription className="text-gray-400">
                  Add a new user to the system. They will need to be approved before they can log in.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="bg-gray-800/50 border-gray-700 text-white"
                    placeholder="user@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    className="bg-gray-800/50 border-gray-700 text-white"
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select value={newUser.role} onValueChange={(value: any) => setNewUser({ ...newUser, role: value })}>
                    <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      <SelectItem value="user" className="text-white focus:bg-gray-800">User</SelectItem>
                      <SelectItem value="manager" className="text-white focus:bg-gray-800">Manager</SelectItem>
                      <SelectItem value="admin" className="text-white focus:bg-gray-800">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={newUser.status} onValueChange={(value: any) => setNewUser({ ...newUser, status: value })}>
                    <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      <SelectItem value="pending" className="text-white focus:bg-gray-800">Pending</SelectItem>
                      <SelectItem value="active" className="text-white focus:bg-gray-800">Active</SelectItem>
                      <SelectItem value="disabled" className="text-white focus:bg-gray-800">Disabled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddUserOpen(false)} className="border-gray-700 text-gray-300">
                  Cancel
                </Button>
                <Button
                  onClick={() => createUserMutation.mutate(newUser)}
                  disabled={createUserMutation.isPending}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500"
                >
                  {createUserMutation.isPending ? 'Creating...' : 'Create User'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Users Table */}
        <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <i className="fas fa-spinner fa-spin text-4xl text-purple-400"></i>
              <p className="mt-4 text-gray-400">Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-12">
              <i className="fas fa-users text-6xl text-gray-600 mb-4"></i>
              <p className="text-gray-400">No users found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-white/5">
                  <TableHead className="text-gray-400">User</TableHead>
                  <TableHead className="text-gray-400">Email</TableHead>
                  <TableHead className="text-gray-400">Role</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">Created</TableHead>
                  <TableHead className="text-gray-400 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id} className="border-white/10 hover:bg-white/5">
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <img
                          src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=ffffff`}
                          alt={user.name}
                          className="w-8 h-8 rounded-full"
                        />
                        <span className="font-medium">{user.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-300">{user.email}</TableCell>
                    <TableCell>
                      <Badge className={getRoleBadgeColor(user.role)}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadgeColor(user.status)}>
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-400">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setLocation(`/admin/users/${user.id}/permissions`)}
                          className="text-purple-400 hover:text-purple-300 hover:bg-purple-500/10"
                          title="Manage Portal Permissions"
                        >
                          <i className="fas fa-shield-alt"></i>
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingUser(user)}
                          className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                          title="Edit User"
                        >
                          <i className="fas fa-edit"></i>
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete ${user.name}?`)) {
                              deleteUserMutation.mutate(user.id);
                            }
                          }}
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          data-testid={`button-delete-user-${user.id}`}
                          title="Delete User"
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

        {/* Edit User Dialog */}
        {editingUser && (
          <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
            <DialogContent className="bg-gray-900 border border-white/10 text-white max-w-2xl">
              <DialogHeader>
                <DialogTitle>Edit User: {editingUser.name}</DialogTitle>
                <DialogDescription className="text-gray-400">
                  Update user information and permissions
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select
                    value={editingUser.role}
                    onValueChange={(value: any) => setEditingUser({ ...editingUser, role: value })}
                  >
                    <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      <SelectItem value="user" className="text-white focus:bg-gray-800">User</SelectItem>
                      <SelectItem value="manager" className="text-white focus:bg-gray-800">Manager</SelectItem>
                      <SelectItem value="admin" className="text-white focus:bg-gray-800">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={editingUser.status}
                    onValueChange={(value: any) => setEditingUser({ ...editingUser, status: value })}
                  >
                    <SelectTrigger className="bg-gray-800/50 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      <SelectItem value="pending" className="text-white focus:bg-gray-800">Pending</SelectItem>
                      <SelectItem value="active" className="text-white focus:bg-gray-800">Active</SelectItem>
                      <SelectItem value="disabled" className="text-white focus:bg-gray-800">Disabled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="terminal49Url">Terminal 49 Dashboard URL</Label>
                  <div className="space-y-1">
                    <Input
                      id="terminal49Url"
                      type="url"
                      value={editingUser.terminal49Url || ''}
                      onChange={(e) => setEditingUser({ ...editingUser, terminal49Url: e.target.value })}
                      className="bg-gray-800/50 border-gray-700 text-white"
                      placeholder="https://app.terminal49.com/user-specific-dashboard"
                    />
                    <p className="text-xs text-gray-400">
                      <i className="fas fa-lock text-yellow-500 mr-1"></i>
                      Secure user-specific Terminal 49 URL. Leave empty to disable access.
                    </p>
                    <p className="text-xs text-blue-400">
                      <i className="fas fa-info-circle mr-1"></i>
                      This URL will be accessed through a secure proxy to hide the actual link
                    </p>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setEditingUser(null)}
                  className="border-gray-700 text-gray-300"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => updateUserMutation.mutate({
                    userId: editingUser.id,
                    updates: {
                      role: editingUser.role,
                      status: editingUser.status,
                      terminal49Url: editingUser.terminal49Url || null,
                    },
                  })}
                  disabled={updateUserMutation.isPending}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500"
                >
                  {updateUserMutation.isPending ? 'Saving...' : 'Save Changes'}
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