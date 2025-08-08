import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/layout/navbar";
import AddUserModal from "@/components/modals/add-user-modal";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";

export default function UserManagement() {
  const [, setLocation] = useLocation();
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: users = [], isLoading } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiRequest('DELETE', `/api/admin/users/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({
        title: "Success",
        description: "User deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete user",
        variant: "destructive",
      });
    },
  });

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = !roleFilter || user.role === roleFilter;
    const matchesStatus = !statusFilter || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleDeleteUser = (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      deleteUserMutation.mutate(userId);
    }
  };

  return (
    <div className="relative z-10">
      <Navbar
        title="User Management"
        showBackButton
        onBackClick={() => setLocation('/admin')}
        actions={
          <Button
            className="neon-border rounded-lg px-4 py-2 font-medium bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 hover:from-neon-cyan/30 hover:to-neon-purple/30 transition-all"
            onClick={() => setShowAddModal(true)}
            data-testid="button-add-user"
          >
            <i className="fas fa-plus mr-2"></i>
            Add User
          </Button>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="neumorphic-inset rounded-lg bg-transparent text-slate-100 placeholder-slate-400"
              data-testid="input-search-users"
            />
          </div>
          <div className="flex space-x-2">
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="neumorphic-inset rounded-lg bg-transparent text-slate-100 w-32" data-testid="select-role-filter">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="user">User</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="neumorphic-inset rounded-lg bg-transparent text-slate-100 w-32" data-testid="select-status-filter">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Users Table */}
        <div className="neumorphic rounded-xl p-6">
          {isLoading ? (
            <div className="text-center py-8">
              <i className="fas fa-spinner animate-spin text-neon-cyan text-2xl"></i>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-8">
              <i className="fas fa-users text-2xl text-slate-500 mb-2"></i>
              <p className="text-slate-400">No users found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="table-users">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left py-3 px-4 font-medium text-slate-300">User</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-300">Role</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-300">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b border-slate-800 hover:bg-slate-800/30" data-testid={`row-user-${user.id}`}>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=00F5FF&color=0A0A0F`}
                            alt="User avatar"
                            className="w-8 h-8 rounded-full"
                            data-testid={`img-user-avatar-${user.id}`}
                          />
                          <div>
                            <div className="font-medium" data-testid={`text-user-name-${user.id}`}>{user.name}</div>
                            <div className="text-sm text-slate-400" data-testid={`text-user-email-${user.id}`}>{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          user.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'
                        }`} data-testid={`text-user-role-${user.id}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          user.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                        }`} data-testid={`text-user-status-${user.id}`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="neumorphic-inset rounded p-2 hover-glow text-xs"
                            disabled
                            data-testid={`button-edit-user-${user.id}`}
                          >
                            <i className="fas fa-edit text-neon-cyan"></i>
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="neumorphic-inset rounded p-2 hover-glow text-xs"
                            disabled
                            data-testid={`button-manage-access-${user.id}`}
                          >
                            <i className="fas fa-key text-neon-mint"></i>
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="neumorphic-inset rounded p-2 hover-glow text-xs"
                            onClick={() => handleDeleteUser(user.id)}
                            disabled={user.role === 'admin' || deleteUserMutation.isPending}
                            data-testid={`button-delete-user-${user.id}`}
                          >
                            <i className="fas fa-trash text-neon-coral"></i>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <AddUserModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
      />
    </div>
  );
}
