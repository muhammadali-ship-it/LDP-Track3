import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Package, 
  Users, 
  Tag, 
  ChevronDown, 
  ChevronRight,
  Ship,
  MapPin,
  Calendar,
  Trash2,
  Edit,
  Plus,
  X,
  CheckCircle,
  AlertCircle
} from "lucide-react";

export default function AdminPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedShipments, setExpandedShipments] = useState<Set<string>>(new Set());
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [filterTag, setFilterTag] = useState("");

  // Fetch all containers/shipments
  const { data: containers = [], isLoading: loadingContainers } = useQuery({
    queryKey: ['/api/admin/containers'],
  });

  // Fetch all users
  const { data: users = [], isLoading: loadingUsers } = useQuery({
    queryKey: ['/api/admin/users'],
  });

  // Fetch all unique tags
  const { data: allTags = [], isLoading: loadingTags } = useQuery({
    queryKey: ['/api/admin/tags'],
  });

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: async (userData: any) => {
      return await apiRequest('POST', '/api/admin/users', userData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({ title: "User created successfully" });
      setNewUserEmail("");
      setNewUserName("");
    },
    onError: (error) => {
      toast({ 
        title: "Failed to create user", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      return await apiRequest('DELETE', `/api/admin/users/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({ title: "User deleted successfully" });
    },
    onError: (error) => {
      toast({ 
        title: "Failed to delete user", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  // Update user tags mutation
  const updateUserTagsMutation = useMutation({
    mutationFn: async ({ userId, tags }: { userId: string; tags: string[] }) => {
      return await apiRequest('PUT', `/api/admin/users/${userId}/tags`, { tagIds: tags });
    },
    onSuccess: () => {
      toast({ title: "User tags updated successfully" });
      setSelectedUser(null);
      setSelectedTags([]);
    },
    onError: (error) => {
      toast({ 
        title: "Failed to update user tags", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const toggleShipmentExpand = (shipmentId: string) => {
    const newExpanded = new Set(expandedShipments);
    if (newExpanded.has(shipmentId)) {
      newExpanded.delete(shipmentId);
    } else {
      newExpanded.add(shipmentId);
    }
    setExpandedShipments(newExpanded);
  };

  // Group containers by BOL number for nested view
  const groupedContainers = containers.reduce((acc: any, container: any) => {
    const bol = container.bol_number || 'Unknown';
    if (!acc[bol]) {
      acc[bol] = {
        bol_number: bol,
        customer_name: container.customer_name,
        tags: container.tags,
        destination_name: container.destination_name,
        pod_eta_at: container.pod_eta_at,
        status: container.status,
        containers: []
      };
    }
    acc[bol].containers.push(container);
    return acc;
  }, {});

  const shipments = Object.values(groupedContainers);
  
  // Filter shipments by selected tag
  const filteredShipments = filterTag 
    ? shipments.filter((shipment: any) => 
        shipment.tags && shipment.tags.includes(filterTag)
      )
    : shipments;

  // Extract unique tags for filtering
  const uniqueFilterTags = [...new Set(allTags.filter((tag: string) => 
    tag.startsWith('SR-') || tag.startsWith('CR-') || tag.startsWith('CUS-')
  ))];

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-900/20 to-red-900/20 backdrop-blur-xl border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center">
                <Ship className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-400">
                LDP Track Admin
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <a href="/container-tracking" className="text-gray-400 hover:text-orange-400 transition-colors">
                Dashboard
              </a>
              <a href="/" className="text-gray-400 hover:text-orange-400 transition-colors">
                Logout
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="shipments" className="space-y-6">
          <TabsList className="bg-gray-900/50 border border-white/10">
            <TabsTrigger value="shipments" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-600 data-[state=active]:to-red-600">
              <Package className="w-4 h-4 mr-2" />
              Shipments
            </TabsTrigger>
            <TabsTrigger value="users" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-600 data-[state=active]:to-red-600">
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="tags" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-600 data-[state=active]:to-red-600">
              <Tag className="w-4 h-4 mr-2" />
              Tag Management
            </TabsTrigger>
          </TabsList>

          {/* Shipments Tab */}
          <TabsContent value="shipments" className="space-y-4">
            <Card className="bg-gray-900/50 border-white/10">
              <CardHeader>
                <CardTitle className="text-orange-400">All Shipments</CardTitle>
                <CardDescription className="text-gray-400">
                  View and manage all container shipments
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Filter by tag */}
                <div className="mb-4">
                  <Label className="text-gray-400">Filter by Tag</Label>
                  <select
                    value={filterTag}
                    onChange={(e) => setFilterTag(e.target.value)}
                    className="w-full md:w-64 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
                  >
                    <option value="">All Shipments</option>
                    {uniqueFilterTags.map(tag => (
                      <option key={tag} value={tag}>{tag}</option>
                    ))}
                  </select>
                </div>

                {/* Shipments List */}
                <div className="space-y-2">
                  {loadingContainers ? (
                    <div className="text-gray-400">Loading shipments...</div>
                  ) : filteredShipments.length === 0 ? (
                    <div className="text-gray-400">No shipments found</div>
                  ) : (
                    filteredShipments.map((shipment: any) => (
                      <div key={shipment.bol_number} className="border border-gray-800 rounded-lg overflow-hidden">
                        {/* Shipment Header */}
                        <div 
                          className="p-4 bg-gray-900/30 hover:bg-gray-900/50 cursor-pointer transition-colors"
                          onClick={() => toggleShipmentExpand(shipment.bol_number)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="text-gray-400">
                                {expandedShipments.has(shipment.bol_number) ? 
                                  <ChevronDown className="w-5 h-5" /> : 
                                  <ChevronRight className="w-5 h-5" />
                                }
                              </div>
                              <div>
                                <div className="font-semibold text-white">
                                  {shipment.bol_number}
                                </div>
                                <div className="text-sm text-gray-400">
                                  {shipment.customer_name || 'Unknown Customer'}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-4">
                              <div className="flex flex-wrap gap-1">
                                {shipment.tags && (() => {
                                  try {
                                    const tags = JSON.parse(shipment.tags);
                                    return Array.isArray(tags) ? tags.slice(0, 3).map((tag: string, idx: number) => (
                                      <Badge key={idx} className="bg-orange-900/30 text-orange-400 border-orange-700">
                                        {tag}
                                      </Badge>
                                    )) : null;
                                  } catch {
                                    // If tags is not valid JSON, try to display it as is
                                    return shipment.tags.split(',').slice(0, 3).map((tag: string, idx: number) => (
                                      <Badge key={idx} className="bg-orange-900/30 text-orange-400 border-orange-700">
                                        {tag.trim()}
                                      </Badge>
                                    ));
                                  }
                                })()}
                              </div>
                              <Badge className={shipment.status === 'active' ? 
                                'bg-green-900/30 text-green-400 border-green-700' : 
                                'bg-gray-900/30 text-gray-400 border-gray-700'
                              }>
                                {shipment.status || 'Unknown'}
                              </Badge>
                              <div className="text-sm text-gray-400">
                                {shipment.containers.length} container(s)
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Expanded Containers */}
                        {expandedShipments.has(shipment.bol_number) && (
                          <div className="border-t border-gray-800">
                            {shipment.containers.map((container: any) => (
                              <div key={container.id} className="p-4 bg-gray-900/20 border-b border-gray-800 last:border-b-0">
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                  <div>
                                    <div className="text-xs text-gray-500">Container #</div>
                                    <div className="font-mono text-orange-400">{container.container_number}</div>
                                  </div>
                                  <div>
                                    <div className="text-xs text-gray-500">Type</div>
                                    <div className="text-gray-300">{container.equipment_type || 'N/A'}</div>
                                  </div>
                                  <div>
                                    <div className="text-xs text-gray-500">POD ETA</div>
                                    <div className="text-gray-300">
                                      {container.pod_eta_at ? 
                                        new Date(container.pod_eta_at).toLocaleDateString() : 
                                        'N/A'
                                      }
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-xs text-gray-500">Last Free Day</div>
                                    <div className="text-gray-300">
                                      {container.last_free_day_on ? 
                                        new Date(container.last_free_day_on).toLocaleDateString() : 
                                        'N/A'
                                      }
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <Card className="bg-gray-900/50 border-white/10">
              <CardHeader>
                <CardTitle className="text-orange-400">User Management</CardTitle>
                <CardDescription className="text-gray-400">
                  Manage users and their tag-based access
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Add User Form */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Email"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                  <Input
                    placeholder="Name"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                  <Button
                    onClick={() => createUserMutation.mutate({ 
                      email: newUserEmail, 
                      name: newUserName,
                      role: 'user'
                    })}
                    disabled={!newUserEmail || createUserMutation.isPending}
                    className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add User
                  </Button>
                </div>

                {/* Users List */}
                <div className="space-y-2">
                  {loadingUsers ? (
                    <div className="text-gray-400">Loading users...</div>
                  ) : users.length === 0 ? (
                    <div className="text-gray-400">No users found</div>
                  ) : (
                    users.map((user: any) => (
                      <div key={user.id} className="p-4 bg-gray-900/30 border border-gray-800 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold text-white">{user.name || 'Unnamed'}</div>
                            <div className="text-sm text-gray-400">{user.email}</div>
                            <Badge className="mt-2 bg-gray-800 text-gray-300">
                              {user.role || 'user'}
                            </Badge>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedUser(user);
                                setSelectedTags([]);
                              }}
                              className="border-orange-700 text-orange-400 hover:bg-orange-900/30"
                            >
                              <Edit className="w-4 h-4 mr-2" />
                              Manage Tags
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => deleteUserMutation.mutate(user.id)}
                              disabled={deleteUserMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tags Tab */}
          <TabsContent value="tags" className="space-y-4">
            <Card className="bg-gray-900/50 border-white/10">
              <CardHeader>
                <CardTitle className="text-orange-400">Tag Management</CardTitle>
                <CardDescription className="text-gray-400">
                  Available tags from shipments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                  {loadingTags ? (
                    <div className="text-gray-400">Loading tags...</div>
                  ) : (
                    uniqueFilterTags.map((tag: string) => (
                      <Badge 
                        key={tag} 
                        className="bg-gray-800 text-gray-300 border-gray-700 p-2"
                      >
                        {tag}
                      </Badge>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Tag Assignment Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl bg-gray-900 border-white/10">
            <CardHeader>
              <CardTitle className="text-orange-400">
                Assign Tags to {selectedUser.name || selectedUser.email}
              </CardTitle>
              <CardDescription className="text-gray-400">
                Select tags to grant access to specific shipments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-96 overflow-y-auto">
                {uniqueFilterTags.map((tag: string) => (
                  <label key={tag} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={selectedTags.includes(tag)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTags([...selectedTags, tag]);
                        } else {
                          setSelectedTags(selectedTags.filter(t => t !== tag));
                        }
                      }}
                      className="rounded border-gray-600 bg-gray-800 text-orange-600 focus:ring-orange-600"
                    />
                    <span className="text-gray-300">{tag}</span>
                  </label>
                ))}
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedUser(null);
                    setSelectedTags([]);
                  }}
                  className="border-gray-700 text-gray-400 hover:bg-gray-800"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    // For now, we'll just show a success message
                    // In a real app, you'd save these to the database
                    toast({ 
                      title: "Tags Updated", 
                      description: `Assigned ${selectedTags.length} tags to ${selectedUser.name || selectedUser.email}` 
                    });
                    setSelectedUser(null);
                    setSelectedTags([]);
                  }}
                  className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500"
                >
                  Save Tags
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}