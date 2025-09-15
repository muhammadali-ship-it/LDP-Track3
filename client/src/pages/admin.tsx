import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import ShipmentDashboard from "@/components/ShipmentDashboard";
import { 
  Package, 
  Users, 
  Tag, 
  ChevronRight,
  ChevronLeft,
  Ship,
  MapPin,
  Calendar,
  Trash2,
  Edit,
  Plus,
  X,
  TrendingUp,
  Activity,
  BarChart3,
  Clock,
  Eye,
  Search,
  Filter,
  MoreVertical,
  Anchor,
  AlertCircle,
  CheckCircle,
  Home,
  Settings,
  LogOut,
  Container as ContainerIcon,
  FileText,
  Bell,
  Terminal,
  RefreshCw,
  Trash,
  Download,
  Loader2,
  Webhook,
  Radio,
  CheckSquare
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";

export default function AdminPanel() {
  const { toast } = useToast();
  const [activeSection, setActiveSection] = useState<"dashboard" | "shipments" | "users" | "logs">("dashboard");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedTagFilter, setSelectedTagFilter] = useState<string[]>([]);
  const [logsTab, setLogsTab] = useState<"requests" | "webhook-activity" | "webhook-status">("requests");

  // Fetch metrics
  const { data: metrics, isLoading: loadingMetrics } = useQuery({
    queryKey: ['/api/admin/metrics'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch all users
  const { data: users = [], isLoading: loadingUsers } = useQuery({
    queryKey: ['/api/admin/users'],
  });

  // Fetch all tags
  const { data: tags = [], isLoading: loadingTags } = useQuery({
    queryKey: ['/api/admin/tags'],
  });

  // Fetch API logs
  const { data: logs = [], isLoading: loadingLogs } = useQuery({
    queryKey: ['/api/admin/logs'],
    refetchInterval: activeSection === 'logs' && logsTab === 'requests' ? 2000 : false,
  });

  // Fetch webhook activity
  const { data: webhookActivity = [], isLoading: loadingWebhookActivity } = useQuery({
    queryKey: ['/api/admin/webhooks/activity'],
    refetchInterval: activeSection === 'logs' && logsTab === 'webhook-activity' ? 5000 : false,
  });

  // Fetch webhook status
  const { data: webhookStatus, isLoading: loadingWebhookStatus } = useQuery({
    queryKey: ['/api/admin/webhooks/status'],
    refetchInterval: activeSection === 'logs' && logsTab === 'webhook-status' ? 10000 : false,
  });

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: async (data: { email: string; name: string; role: string }) => {
      return await apiRequest('POST', '/api/admin/users', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({ title: "User created successfully" });
    },
    onError: (error) => {
      toast({ 
        title: "Failed to create user", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await apiRequest('PUT', `/api/admin/users/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({ title: "User updated successfully" });
    },
    onError: (error) => {
      toast({ 
        title: "Failed to update user", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/admin/users/${id}`);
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
    mutationFn: async ({ userId, tagIds }: { userId: string; tagIds: string[] }) => {
      return await apiRequest('PUT', `/api/admin/users/${userId}/tags`, { tagIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({ title: "User tags updated successfully" });
    },
    onError: (error) => {
      toast({ 
        title: "Failed to update user tags", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  // Create tag mutation
  const createTagMutation = useMutation({
    mutationFn: async (data: { name: string; description?: string }) => {
      return await apiRequest('POST', '/api/admin/tags', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/tags'] });
      toast({ title: "Tag created successfully" });
    },
    onError: (error) => {
      toast({ 
        title: "Failed to create tag", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  // Delete tag mutation
  const deleteTagMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/admin/tags/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/tags'] });
      toast({ title: "Tag deleted successfully" });
    },
    onError: (error) => {
      toast({ 
        title: "Failed to delete tag", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const formatDateTime = (date: Date | string) => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getLogTypeColor = (type: string) => {
    switch(type) {
      case 'api': return 'text-blue-400 bg-blue-400/10';
      case 'webhook': return 'text-purple-400 bg-purple-400/10';
      case 'import': return 'text-green-400 bg-green-400/10';
      case 'error': return 'text-red-400 bg-red-400/10';
      default: return 'text-gray-400 bg-gray-400/10';
    }
  };

  const getLogIcon = (type: string) => {
    switch(type) {
      case 'api': return <Terminal className="w-3 h-3" />;
      case 'webhook': return <Webhook className="w-3 h-3" />;
      case 'import': return <Download className="w-3 h-3" />;
      case 'error': return <AlertCircle className="w-3 h-3" />;
      default: return <FileText className="w-3 h-3" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-[#0f1318] to-gray-900">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-[#1a1f2e]/90 backdrop-blur-xl border-r border-gray-800 p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Admin Panel</h1>
              <p className="text-xs text-gray-400">LDP Logistics</p>
            </div>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => setActiveSection("dashboard")}
              className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-all ${
                activeSection === "dashboard" 
                  ? "bg-gradient-to-r from-orange-500/20 to-red-500/20 text-white border-l-2 border-orange-500" 
                  : "text-gray-400 hover:text-white hover:bg-gray-800/50"
              }`}
              data-testid="nav-dashboard"
            >
              <Home className="w-4 h-4" />
              Dashboard
            </button>
            
            <button
              onClick={() => setActiveSection("shipments")}
              className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-all ${
                activeSection === "shipments" 
                  ? "bg-gradient-to-r from-orange-500/20 to-red-500/20 text-white border-l-2 border-orange-500" 
                  : "text-gray-400 hover:text-white hover:bg-gray-800/50"
              }`}
              data-testid="nav-shipments"
            >
              <Ship className="w-4 h-4" />
              Shipments
            </button>
            
            <button
              onClick={() => setActiveSection("users")}
              className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-all ${
                activeSection === "users" 
                  ? "bg-gradient-to-r from-orange-500/20 to-red-500/20 text-white border-l-2 border-orange-500" 
                  : "text-gray-400 hover:text-white hover:bg-gray-800/50"
              }`}
              data-testid="nav-users"
            >
              <Users className="w-4 h-4" />
              Users
            </button>
            
            <button
              onClick={() => setActiveSection("logs")}
              className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-all ${
                activeSection === "logs" 
                  ? "bg-gradient-to-r from-orange-500/20 to-red-500/20 text-white border-l-2 border-orange-500" 
                  : "text-gray-400 hover:text-white hover:bg-gray-800/50"
              }`}
              data-testid="nav-logs"
            >
              <FileText className="w-4 h-4" />
              API & Logs
            </button>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          {activeSection === "dashboard" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Dashboard</h2>
                <p className="text-gray-400">System overview and metrics</p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-[#1a1f2e]/90 backdrop-blur-xl border-gray-800">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400">Total Shipments</p>
                        <p className="text-2xl font-bold text-white" data-testid="metric-total-shipments">
                          {metrics?.totalShipments || 0}
                        </p>
                      </div>
                      <Ship className="w-8 h-8 text-blue-400" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-[#1a1f2e]/90 backdrop-blur-xl border-gray-800">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400">Total Containers</p>
                        <p className="text-2xl font-bold text-white" data-testid="metric-total-containers">
                          {metrics?.totalContainers || 0}
                        </p>
                      </div>
                      <ContainerIcon className="w-8 h-8 text-purple-400" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-[#1a1f2e]/90 backdrop-blur-xl border-gray-800">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400">Webhook Deliveries</p>
                        <p className="text-2xl font-bold text-white" data-testid="metric-webhook-deliveries">
                          {metrics?.webhook?.deliveryCount || 0}
                        </p>
                      </div>
                      <Webhook className="w-8 h-8 text-green-400" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-[#1a1f2e]/90 backdrop-blur-xl border-gray-800">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400">Webhook Errors</p>
                        <p className="text-2xl font-bold text-white" data-testid="metric-webhook-errors">
                          {metrics?.webhook?.errorCount || 0}
                        </p>
                      </div>
                      <AlertCircle className="w-8 h-8 text-red-400" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Webhook Activity */}
              <Card className="bg-[#1a1f2e]/90 backdrop-blur-xl border-gray-800">
                <CardHeader>
                  <CardTitle className="text-white">Recent Webhook Activity</CardTitle>
                  <CardDescription className="text-gray-400">
                    Latest shipment updates from webhooks
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {metrics?.webhook?.recentActivity?.slice(0, 5).map((activity: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          {activity.status === 'success' ? (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-red-400" />
                          )}
                          <div>
                            <p className="text-sm text-white">{activity.shipment || 'Unknown'}</p>
                            <p className="text-xs text-gray-400">{activity.action}</p>
                          </div>
                        </div>
                        <span className="text-xs text-gray-500">
                          {formatDateTime(activity.timestamp)}
                        </span>
                      </div>
                    )) || (
                      <p className="text-gray-500 text-center py-4">No recent webhook activity</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === "shipments" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">Shipments</h2>
                  <p className="text-gray-400">Manage and track all shipments</p>
                </div>
                
                {/* Tag Filter */}
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="border-gray-700" data-testid="button-tag-filter">
                      <Filter className="w-4 h-4 mr-2" />
                      Filter by Tags ({selectedTagFilter.length})
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64 bg-[#1a1f2e] border-gray-700">
                    <div className="space-y-2">
                      <h4 className="font-medium text-white mb-2">Select Tags</h4>
                      {tags.map((tag: any) => (
                        <div key={tag.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={tag.id}
                            checked={selectedTagFilter.includes(tag.name)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedTagFilter([...selectedTagFilter, tag.name]);
                              } else {
                                setSelectedTagFilter(selectedTagFilter.filter(t => t !== tag.name));
                              }
                            }}
                            data-testid={`checkbox-tag-${tag.id}`}
                          />
                          <label
                            htmlFor={tag.id}
                            className="text-sm font-medium text-gray-300 cursor-pointer"
                          >
                            {tag.name}
                          </label>
                        </div>
                      ))}
                      {tags.length === 0 && (
                        <p className="text-gray-500 text-sm">No tags available</p>
                      )}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Shipment Dashboard */}
              <ShipmentDashboard 
                apiPath="/api/admin/containers" 
                tagFilter={selectedTagFilter.length > 0 ? selectedTagFilter : undefined}
              />
            </div>
          )}

          {activeSection === "users" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">User Management</h2>
                  <p className="text-gray-400">Manage users and their access</p>
                </div>
                <Button 
                  className="bg-gradient-to-r from-blue-500 to-purple-500"
                  data-testid="button-create-user"
                  onClick={() => {
                    // TODO: Open create user dialog
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add User
                </Button>
              </div>

              {/* Users List */}
              <Card className="bg-[#1a1f2e]/90 backdrop-blur-xl border-gray-800">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b border-gray-800">
                        <tr>
                          <th className="text-left px-6 py-4 text-xs font-medium text-gray-400 uppercase">Email</th>
                          <th className="text-left px-6 py-4 text-xs font-medium text-gray-400 uppercase">Name</th>
                          <th className="text-left px-6 py-4 text-xs font-medium text-gray-400 uppercase">Role</th>
                          <th className="text-left px-6 py-4 text-xs font-medium text-gray-400 uppercase">Tags</th>
                          <th className="text-right px-6 py-4 text-xs font-medium text-gray-400 uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user: any) => (
                          <tr key={user.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                            <td className="px-6 py-4">
                              <p className="text-white" data-testid={`user-email-${user.id}`}>{user.email}</p>
                            </td>
                            <td className="px-6 py-4">
                              <p className="text-gray-300">{user.name || '-'}</p>
                            </td>
                            <td className="px-6 py-4">
                              <Badge className={user.role === 'admin' ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-400'}>
                                {user.role}
                              </Badge>
                            </td>
                            <td className="px-6 py-4">
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="border-gray-700"
                                    data-testid={`button-manage-tags-${user.id}`}
                                  >
                                    <Tag className="w-3 h-3 mr-1" />
                                    Manage Tags
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-80 bg-[#1a1f2e] border-gray-700">
                                  <UserTagManager 
                                    userId={user.id} 
                                    allTags={tags}
                                    onUpdate={(tagIds) => {
                                      updateUserTagsMutation.mutate({ userId: user.id, tagIds });
                                    }}
                                  />
                                </PopoverContent>
                              </Popover>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-gray-400 hover:text-white"
                                  data-testid={`button-edit-user-${user.id}`}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-red-400 hover:text-red-300"
                                  onClick={() => deleteUserMutation.mutate(user.id)}
                                  data-testid={`button-delete-user-${user.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {users.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        No users found
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Tags Management */}
              <Card className="bg-[#1a1f2e]/90 backdrop-blur-xl border-gray-800">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-white">Tags</CardTitle>
                      <CardDescription className="text-gray-400">
                        Manage tags for shipment filtering
                      </CardDescription>
                    </div>
                    <Button 
                      size="sm"
                      className="bg-gradient-to-r from-blue-500 to-purple-500"
                      data-testid="button-create-tag"
                      onClick={() => {
                        // TODO: Open create tag dialog
                      }}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Tag
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {tags.map((tag: any) => (
                      <div key={tag.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                        <div>
                          <p className="text-white font-medium">{tag.name}</p>
                          {tag.description && (
                            <p className="text-xs text-gray-400">{tag.description}</p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-400 hover:text-red-300"
                          onClick={() => deleteTagMutation.mutate(tag.id)}
                          data-testid={`button-delete-tag-${tag.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    {tags.length === 0 && (
                      <p className="text-gray-500 text-center py-4">No tags created yet</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === "logs" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">API & Logs</h2>
                <p className="text-gray-400">Monitor API activity and webhook events</p>
              </div>

              <Tabs value={logsTab} onValueChange={(value: any) => setLogsTab(value)}>
                <TabsList className="bg-[#1a1f2e] border-gray-800">
                  <TabsTrigger value="requests" data-testid="tab-requests">Requests</TabsTrigger>
                  <TabsTrigger value="webhook-activity" data-testid="tab-webhook-activity">Webhook Activity</TabsTrigger>
                  <TabsTrigger value="webhook-status" data-testid="tab-webhook-status">Webhook Status</TabsTrigger>
                </TabsList>

                <TabsContent value="requests" className="space-y-4">
                  <Card className="bg-[#1a1f2e]/90 backdrop-blur-xl border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-white">API Request Logs</CardTitle>
                      <CardDescription className="text-gray-400">
                        Real-time API activity monitoring
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 max-h-[600px] overflow-y-auto">
                        {logs.slice(0, 100).map((log: any, idx: number) => (
                          <div key={idx} className="flex items-start gap-3 p-3 bg-gray-800/50 rounded-lg">
                            <Badge className={`${getLogTypeColor(log.type)} border-0`}>
                              {getLogIcon(log.type)}
                              {log.type}
                            </Badge>
                            <div className="flex-1">
                              <p className="text-sm text-white">{log.message}</p>
                              {log.method && log.path && (
                                <p className="text-xs text-gray-400 mt-1">
                                  {log.method} {log.path} - {log.status}
                                </p>
                              )}
                            </div>
                            <span className="text-xs text-gray-500">
                              {formatDateTime(log.timestamp)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="webhook-activity" className="space-y-4">
                  <Card className="bg-[#1a1f2e]/90 backdrop-blur-xl border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-white">Webhook Activity</CardTitle>
                      <CardDescription className="text-gray-400">
                        Recent webhook deliveries and updates
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 max-h-[600px] overflow-y-auto">
                        {webhookActivity.map((activity: any, idx: number) => (
                          <div key={idx} className="flex items-start gap-3 p-3 bg-gray-800/50 rounded-lg">
                            <div className="flex items-center gap-2">
                              {activity.status === 'success' ? (
                                <CheckCircle className="w-4 h-4 text-green-400" />
                              ) : (
                                <AlertCircle className="w-4 h-4 text-red-400" />
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="text-sm text-white">
                                {activity.action} - {activity.bolNumber || activity.shipmentId || 'Unknown'}
                              </p>
                              {activity.error && (
                                <p className="text-xs text-red-400 mt-1">{activity.error}</p>
                              )}
                            </div>
                            <span className="text-xs text-gray-500">
                              {formatDateTime(activity.timestamp)}
                            </span>
                          </div>
                        ))}
                        {webhookActivity.length === 0 && (
                          <p className="text-gray-500 text-center py-8">No webhook activity yet</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="webhook-status" className="space-y-4">
                  <Card className="bg-[#1a1f2e]/90 backdrop-blur-xl border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-white">Webhook Status</CardTitle>
                      <CardDescription className="text-gray-400">
                        Current webhook configuration and health
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <Radio className={`w-5 h-5 ${webhookStatus?.active ? 'text-green-400' : 'text-gray-400'}`} />
                            <div>
                              <p className="text-white font-medium">Status</p>
                              <p className="text-sm text-gray-400">Webhook endpoint state</p>
                            </div>
                          </div>
                          <Badge className={webhookStatus?.active ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'}>
                            {webhookStatus?.active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>

                        {webhookStatus?.endpointUrl && (
                          <div className="p-4 bg-gray-800/50 rounded-lg">
                            <p className="text-sm text-gray-400 mb-1">Endpoint URL</p>
                            <p className="text-white font-mono text-sm">{webhookStatus.endpointUrl}</p>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 bg-gray-800/50 rounded-lg">
                            <p className="text-sm text-gray-400 mb-1">Total Deliveries</p>
                            <p className="text-2xl font-bold text-white">{webhookStatus?.deliveryCount || 0}</p>
                          </div>
                          <div className="p-4 bg-gray-800/50 rounded-lg">
                            <p className="text-sm text-gray-400 mb-1">Total Errors</p>
                            <p className="text-2xl font-bold text-red-400">{webhookStatus?.errorCount || 0}</p>
                          </div>
                        </div>

                        {webhookStatus?.lastDeliveryAt && (
                          <div className="p-4 bg-gray-800/50 rounded-lg">
                            <p className="text-sm text-gray-400 mb-1">Last Delivery</p>
                            <p className="text-white">{formatDateTime(webhookStatus.lastDeliveryAt)}</p>
                          </div>
                        )}

                        {webhookStatus?.lastError && (
                          <div className="p-4 bg-red-900/20 rounded-lg border border-red-500/20">
                            <p className="text-sm text-red-400 mb-1">Last Error</p>
                            <p className="text-white text-sm">{webhookStatus.lastError}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// User Tag Manager Component
function UserTagManager({ userId, allTags, onUpdate }: { 
  userId: string; 
  allTags: any[]; 
  onUpdate: (tagIds: string[]) => void;
}) {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch user's current tags
  useEffect(() => {
    fetch(`/api/admin/users/${userId}/tags`)
      .then(res => res.json())
      .then(userTags => {
        setSelectedTags(userTags.map((t: any) => t.id));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h4 className="font-medium text-white">Assign Tags</h4>
      <p className="text-xs text-gray-400">
        Select tags to filter shipments for this user
      </p>
      
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {allTags.map((tag) => (
          <div key={tag.id} className="flex items-center space-x-2">
            <Checkbox
              id={`user-tag-${tag.id}`}
              checked={selectedTags.includes(tag.id)}
              onCheckedChange={(checked) => {
                if (checked) {
                  setSelectedTags([...selectedTags, tag.id]);
                } else {
                  setSelectedTags(selectedTags.filter(t => t !== tag.id));
                }
              }}
              data-testid={`checkbox-user-tag-${tag.id}`}
            />
            <label
              htmlFor={`user-tag-${tag.id}`}
              className="text-sm font-medium text-gray-300 cursor-pointer flex-1"
            >
              {tag.name}
              {tag.description && (
                <span className="block text-xs text-gray-500">{tag.description}</span>
              )}
            </label>
          </div>
        ))}
      </div>
      
      <Button
        className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
        onClick={() => onUpdate(selectedTags)}
        data-testid="button-save-user-tags"
      >
        <CheckSquare className="w-4 h-4 mr-2" />
        Save Tags
      </Button>
    </div>
  );
}