import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2, UserPlus, Tag, Save, X, Users, Shield } from "lucide-react";

export default function UserManagement() {
  const { toast } = useToast();
  const [editingUser, setEditingUser] = useState<any>(null);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [editingUserTags, setEditingUserTags] = useState<any>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [newTagDescription, setNewTagDescription] = useState("");

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "user"
  });

  // Fetch users
  const { data: users = [], isLoading: loadingUsers, refetch: refetchUsers } = useQuery({
    queryKey: ['/api/admin/users'],
  });

  // Fetch all tags
  const { data: allTags = [], refetch: refetchTags } = useQuery({
    queryKey: ['/api/admin/all-tags'],
  });

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('/api/admin/users', 'POST', data);
    },
    onSuccess: () => {
      refetchUsers();
      setIsAddingUser(false);
      setFormData({ name: "", email: "", role: "user" });
      toast({ title: "Success", description: "User created successfully" });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: "Failed to create user", 
        variant: "destructive" 
      });
    }
  });

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      return apiRequest(`/api/admin/users/${id}`, 'PUT', data);
    },
    onSuccess: () => {
      refetchUsers();
      setEditingUser(null);
      setFormData({ name: "", email: "", role: "user" });
      toast({ title: "Success", description: "User updated successfully" });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: "Failed to update user", 
        variant: "destructive" 
      });
    }
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/admin/users/${id}`, 'DELETE');
    },
    onSuccess: () => {
      refetchUsers();
      toast({ title: "Success", description: "User deleted successfully" });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: "Failed to delete user", 
        variant: "destructive" 
      });
    }
  });

  // Update user tags mutation
  const updateUserTagsMutation = useMutation({
    mutationFn: async ({ userId, tagIds }: any) => {
      return apiRequest(`/api/admin/users/${userId}/tags`, 'PUT', { tagIds });
    },
    onSuccess: () => {
      refetchUsers();
      setEditingUserTags(null);
      setSelectedTags([]);
      toast({ title: "Success", description: "User tags updated successfully" });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: "Failed to update user tags", 
        variant: "destructive" 
      });
    }
  });

  // Create tag mutation
  const createTagMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('/api/admin/tags', 'POST', data);
    },
    onSuccess: () => {
      refetchTags();
      setIsAddingTag(false);
      setNewTagName("");
      setNewTagDescription("");
      toast({ title: "Success", description: "Tag created successfully" });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: "Failed to create tag", 
        variant: "destructive" 
      });
    }
  });

  // Delete tag mutation
  const deleteTagMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/admin/tags/${id}`, 'DELETE');
    },
    onSuccess: () => {
      refetchTags();
      toast({ title: "Success", description: "Tag deleted successfully" });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: "Failed to delete tag", 
        variant: "destructive" 
      });
    }
  });

  // Fetch user tags when editing
  const { data: userTags = [] } = useQuery({
    queryKey: editingUserTags ? [`/api/admin/users/${editingUserTags.id}/tags`] : ['no-user'],
    enabled: !!editingUserTags,
  });

  // Set selected tags when user tags are loaded
  useState(() => {
    if (userTags && userTags.length > 0) {
      setSelectedTags(userTags.map((tag: any) => tag.id));
    }
  });

  const handleAddUser = () => {
    createUserMutation.mutate(formData);
  };

  const handleUpdateUser = () => {
    if (editingUser) {
      updateUserMutation.mutate({ id: editingUser.id, ...formData });
    }
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      deleteUserMutation.mutate(userId);
    }
  };

  const handleEditUser = (user: any) => {
    setEditingUser(user);
    setFormData({
      name: user.name || "",
      email: user.email,
      role: user.role || "user"
    });
  };

  const handleEditUserTags = async (user: any) => {
    setEditingUserTags(user);
    // Fetch current user tags
    const response = await fetch(`/api/admin/users/${user.id}/tags`);
    const tags = await response.json();
    setSelectedTags(tags.map((tag: any) => tag.id));
  };

  const handleSaveUserTags = () => {
    if (editingUserTags) {
      updateUserTagsMutation.mutate({
        userId: editingUserTags.id,
        tagIds: selectedTags
      });
    }
  };

  const handleCreateTag = () => {
    if (!newTagName.trim()) {
      toast({ 
        title: "Error", 
        description: "Tag name is required", 
        variant: "destructive" 
      });
      return;
    }
    createTagMutation.mutate({
      name: newTagName,
      description: newTagDescription
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">User Management</h2>
        <div className="flex gap-2">
          <Button
            onClick={() => setIsAddingTag(true)}
            className="bg-purple-600 hover:bg-purple-700"
          >
            <Tag className="w-4 h-4 mr-2" />
            Manage Tags
          </Button>
          <Button
            onClick={() => setIsAddingUser(true)}
            className="bg-green-600 hover:bg-green-700"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-[#1a1f2e] border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-white">{users.length}</div>
                <div className="text-sm text-gray-400 mt-1">Total Users</div>
              </div>
              <Users className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#1a1f2e] border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-white">
                  {users.filter((u: any) => u.role === 'admin').length}
                </div>
                <div className="text-sm text-gray-400 mt-1">Admin Users</div>
              </div>
              <Shield className="w-8 h-8 text-orange-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#1a1f2e] border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-white">{allTags.length}</div>
                <div className="text-sm text-gray-400 mt-1">Available Tags</div>
              </div>
              <Tag className="w-8 h-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users List */}
      <Card className="bg-[#1a1f2e] border-gray-800">
        <CardHeader>
          <CardTitle className="text-white">Users</CardTitle>
          <CardDescription className="text-gray-400">
            Manage user accounts and their tag-based access permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingUsers ? (
            <div className="text-gray-400 text-center py-8">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="text-gray-400 text-center py-8">No users found</div>
          ) : (
            <div className="space-y-2">
              {users.map((user: any) => (
                <div key={user.id} className="p-4 bg-[#0f1419] rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="text-white font-medium">
                            {user.name || 'Unnamed User'}
                          </div>
                          <div className="text-gray-400 text-sm">{user.email}</div>
                        </div>
                        <Badge className={`${
                          user.role === 'admin' 
                            ? 'bg-orange-600/20 text-orange-400' 
                            : 'bg-blue-600/20 text-blue-400'
                        } border-0`}>
                          {user.role || 'user'}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditUserTags(user)}
                        className="text-purple-400 hover:text-purple-300"
                      >
                        <Tag className="w-4 h-4 mr-1" />
                        Tags
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditUser(user)}
                        className="text-blue-400 hover:text-blue-300"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit User Dialog */}
      <Dialog open={isAddingUser || !!editingUser} onOpenChange={(open) => {
        if (!open) {
          setIsAddingUser(false);
          setEditingUser(null);
          setFormData({ name: "", email: "", role: "user" });
        }
      }}>
        <DialogContent className="bg-[#1a1f2e] border-gray-800">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingUser ? 'Edit User' : 'Add New User'}
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {editingUser ? 'Update user information' : 'Create a new user account'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-gray-300">Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-[#0f1419] border-gray-700 text-white"
                placeholder="Enter user's name"
              />
            </div>
            <div>
              <Label htmlFor="email" className="text-gray-300">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="bg-[#0f1419] border-gray-700 text-white"
                placeholder="user@example.com"
                required
              />
            </div>
            <div>
              <Label htmlFor="role" className="text-gray-300">Role</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger className="bg-[#0f1419] border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1a1f2e] border-gray-700">
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => {
                setIsAddingUser(false);
                setEditingUser(null);
                setFormData({ name: "", email: "", role: "user" });
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={editingUser ? handleUpdateUser : handleAddUser}
              className="bg-green-600 hover:bg-green-700"
              disabled={!formData.email}
            >
              <Save className="w-4 h-4 mr-2" />
              {editingUser ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Tags Dialog */}
      <Dialog open={!!editingUserTags} onOpenChange={(open) => {
        if (!open) {
          setEditingUserTags(null);
          setSelectedTags([]);
        }
      }}>
        <DialogContent className="bg-[#1a1f2e] border-gray-800 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white">Manage User Tags</DialogTitle>
            <DialogDescription className="text-gray-400">
              Assign shipment tags to {editingUserTags?.name || editingUserTags?.email}.
              Users will only see shipments matching their assigned tags.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-2">
              {allTags.length === 0 ? (
                <div className="text-gray-400 text-center py-8">
                  No tags available. Create tags first.
                </div>
              ) : (
                allTags.map((tag: any) => (
                  <div key={tag.id} className="flex items-center space-x-3 p-3 bg-[#0f1419] rounded-lg">
                    <Checkbox
                      id={tag.id}
                      checked={selectedTags.includes(tag.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedTags([...selectedTags, tag.id]);
                        } else {
                          setSelectedTags(selectedTags.filter(id => id !== tag.id));
                        }
                      }}
                      className="border-gray-600"
                    />
                    <Label
                      htmlFor={tag.id}
                      className="flex-1 cursor-pointer text-white"
                    >
                      <div className="font-medium">{tag.name}</div>
                      {tag.description && (
                        <div className="text-sm text-gray-400">{tag.description}</div>
                      )}
                    </Label>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => {
                setEditingUserTags(null);
                setSelectedTags([]);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveUserTags}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Tags
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manage Tags Dialog */}
      <Dialog open={isAddingTag} onOpenChange={setIsAddingTag}>
        <DialogContent className="bg-[#1a1f2e] border-gray-800 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white">Manage Tags</DialogTitle>
            <DialogDescription className="text-gray-400">
              Create and manage shipment tags for user access control
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2">
              <div className="flex-1 space-y-2">
                <Input
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  placeholder="Tag name"
                  className="bg-[#0f1419] border-gray-700 text-white"
                />
                <Input
                  value={newTagDescription}
                  onChange={(e) => setNewTagDescription(e.target.value)}
                  placeholder="Tag description (optional)"
                  className="bg-[#0f1419] border-gray-700 text-white"
                />
              </div>
              <Button
                onClick={handleCreateTag}
                className="bg-green-600 hover:bg-green-700"
                disabled={!newTagName.trim()}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
            <ScrollArea className="h-[300px]">
              <div className="space-y-2 pr-4">
                {allTags.map((tag: any) => (
                  <div key={tag.id} className="flex items-center justify-between p-3 bg-[#0f1419] rounded-lg">
                    <div>
                      <div className="text-white font-medium">{tag.name}</div>
                      {tag.description && (
                        <div className="text-sm text-gray-400">{tag.description}</div>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteTagMutation.mutate(tag.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setIsAddingTag(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}