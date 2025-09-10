import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Package, 
  Users, 
  Tag, 
  ChevronRight,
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
  MoreVertical
} from "lucide-react";

export default function AdminPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedShipment, setSelectedShipment] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"shipments" | "users" | "stats">("shipments");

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

  // Group containers by BOL number
  const groupedContainers = containers.reduce((acc: any, container: any) => {
    const bol = container.bol_number || 'Unknown';
    if (!acc[bol]) {
      let parsedTags = [];
      if (container.tags) {
        try {
          const tags = JSON.parse(container.tags);
          parsedTags = Array.isArray(tags) ? tags : [];
        } catch {
          parsedTags = container.tags.split(',').map((t: string) => t.trim());
        }
      }
      
      acc[bol] = {
        bol_number: bol,
        shipment_id: container.shipment_id,
        customer_name: container.customer_name,
        tags: parsedTags,
        destination_name: container.destination_name,
        pol_port_name: container.pol_port_name,
        pod_port_name: container.pod_port_name,
        pod_eta_at: container.pod_eta_at,
        status: container.status,
        shipping_line_name: container.shipping_line_name,
        containers: []
      };
    }
    acc[bol].containers.push(container);
    return acc;
  }, {});

  const shipments = Object.values(groupedContainers);
  
  // Filter shipments
  const filteredShipments = shipments.filter((shipment: any) => 
    searchTerm === "" || 
    shipment.bol_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    shipment.customer_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate stats
  const activeShipments = shipments.filter((s: any) => s.status === 'active').length;
  const totalContainers = containers.length;
  const uniqueCustomers = [...new Set(containers.map((c: any) => c.customer_name))].length;

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusColor = (status: string | null) => {
    switch(status) {
      case 'active': return 'text-green-400 bg-green-400/10';
      case 'completed': return 'text-blue-400 bg-blue-400/10';
      case 'hold': return 'text-yellow-400 bg-yellow-400/10';
      default: return 'text-gray-400 bg-gray-400/10';
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1419]">
      {/* Header */}
      <div className="bg-[#1a1f2e] border-b border-gray-800">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-xl font-bold text-white">Warehouse Admin</h1>
              </div>
              
              {/* Tab Navigation */}
              <div className="flex space-x-1">
                <button
                  onClick={() => setActiveTab("shipments")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === "shipments" 
                      ? "bg-gray-800 text-white" 
                      : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                  }`}
                >
                  Shipments
                </button>
                <button
                  onClick={() => setActiveTab("users")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === "users" 
                      ? "bg-gray-800 text-white" 
                      : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                  }`}
                >
                  Users
                </button>
                <button
                  onClick={() => setActiveTab("stats")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === "stats" 
                      ? "bg-gray-800 text-white" 
                      : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                  }`}
                >
                  Statistics
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <a href="/container-tracking" className="text-gray-400 hover:text-white transition-colors">
                Dashboard
              </a>
              <a href="/" className="text-gray-400 hover:text-white transition-colors">
                Logout
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-73px)]">
        {/* Sidebar - Shipments List */}
        {activeTab === "shipments" && (
          <>
            <div className="w-96 bg-[#1a1f2e] border-r border-gray-800 overflow-y-auto">
              <div className="p-4 border-b border-gray-800">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder="Search shipments..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-[#0f1419] border-gray-700 text-white placeholder-gray-500 h-9"
                  />
                </div>
              </div>

              <div className="p-4 space-y-3">
                {loadingContainers ? (
                  <div className="text-gray-400 text-center py-8">Loading...</div>
                ) : filteredShipments.length === 0 ? (
                  <div className="text-gray-400 text-center py-8">No shipments found</div>
                ) : (
                  filteredShipments.slice(0, 20).map((shipment: any) => (
                    <Card 
                      key={shipment.bol_number}
                      className={`bg-[#0f1419] border-gray-800 cursor-pointer transition-all hover:border-purple-600/50 ${
                        selectedShipment?.bol_number === shipment.bol_number ? 'border-purple-600' : ''
                      }`}
                      onClick={() => setSelectedShipment(shipment)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="text-white font-medium text-sm">{shipment.bol_number}</div>
                            <div className="text-gray-400 text-xs mt-1">{shipment.customer_name || 'Unknown'}</div>
                          </div>
                          <Badge className={`${getStatusColor(shipment.status)} border-0 text-xs`}>
                            {shipment.status || 'pending'}
                          </Badge>
                        </div>

                        <div className="flex items-center text-xs text-gray-400 mb-2">
                          <MapPin className="w-3 h-3 mr-1" />
                          <span className="truncate">
                            {shipment.pol_port_name || 'N/A'} → {shipment.pod_port_name || 'N/A'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center text-gray-400">
                            <Package className="w-3 h-3 mr-1" />
                            <span>{shipment.containers.length} containers</span>
                          </div>
                          <Button 
                            size="sm" 
                            className="h-6 px-2 bg-purple-600 hover:bg-purple-700 text-xs"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            View
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 bg-[#0f1419] overflow-y-auto">
              {selectedShipment ? (
                <div className="p-6">
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-white mb-2">Shipment Details</h2>
                    <p className="text-gray-400">BOL: {selectedShipment.bol_number}</p>
                  </div>

                  {/* Shipment Info Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card className="bg-[#1a1f2e] border-gray-800">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-400 text-sm">Origin Port</span>
                          <Ship className="w-4 h-4 text-purple-400" />
                        </div>
                        <div className="text-white font-semibold">{selectedShipment.pol_port_name || 'N/A'}</div>
                      </CardContent>
                    </Card>

                    <Card className="bg-[#1a1f2e] border-gray-800">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-400 text-sm">Destination Port</span>
                          <MapPin className="w-4 h-4 text-blue-400" />
                        </div>
                        <div className="text-white font-semibold">{selectedShipment.pod_port_name || 'N/A'}</div>
                      </CardContent>
                    </Card>

                    <Card className="bg-[#1a1f2e] border-gray-800">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-400 text-sm">ETA</span>
                          <Calendar className="w-4 h-4 text-green-400" />
                        </div>
                        <div className="text-white font-semibold">{formatDate(selectedShipment.pod_eta_at)}</div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Containers Table */}
                  <Card className="bg-[#1a1f2e] border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-white text-lg">Containers ({selectedShipment.containers.length})</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-gray-800">
                              <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase">Container #</th>
                              <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase">Type</th>
                              <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase">Status</th>
                              <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase">Last Free Day</th>
                              <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase">Pickup</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedShipment.containers.map((container: any) => (
                              <tr key={container.id} className="border-b border-gray-800/50">
                                <td className="py-3 px-4 text-sm text-purple-400 font-mono">
                                  {container.container_number}
                                </td>
                                <td className="py-3 px-4 text-sm text-gray-300">
                                  {container.equipment_type || 'N/A'}
                                </td>
                                <td className="py-3 px-4">
                                  <Badge className={`${getStatusColor(container.status)} border-0 text-xs`}>
                                    {container.available_for_pickup ? 'Available' : 'In Transit'}
                                  </Badge>
                                </td>
                                <td className="py-3 px-4 text-sm text-gray-300">
                                  {formatDate(container.last_free_day_on)}
                                </td>
                                <td className="py-3 px-4 text-sm text-gray-300">
                                  {formatDate(container.pickup_appointment_at)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-400 mb-2">Select a shipment</h3>
                    <p className="text-sm text-gray-500">Choose a shipment from the left to view details</p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Statistics Tab */}
        {activeTab === "stats" && (
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-purple-600/20 flex items-center justify-center">
                      <Package className="w-6 h-6 text-purple-400" />
                    </div>
                    <TrendingUp className="w-4 h-4 text-green-400" />
                  </div>
                  <div className="text-2xl font-bold text-white">{totalContainers}</div>
                  <div className="text-sm text-gray-400 mt-1">Total Containers</div>
                </CardContent>
              </Card>

              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-blue-600/20 flex items-center justify-center">
                      <Ship className="w-6 h-6 text-blue-400" />
                    </div>
                    <Activity className="w-4 h-4 text-green-400" />
                  </div>
                  <div className="text-2xl font-bold text-white">{shipments.length}</div>
                  <div className="text-sm text-gray-400 mt-1">Total Shipments</div>
                </CardContent>
              </Card>

              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-green-600/20 flex items-center justify-center">
                      <Activity className="w-6 h-6 text-green-400" />
                    </div>
                    <Clock className="w-4 h-4 text-yellow-400" />
                  </div>
                  <div className="text-2xl font-bold text-white">{activeShipments}</div>
                  <div className="text-sm text-gray-400 mt-1">Active Shipments</div>
                </CardContent>
              </Card>

              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-orange-600/20 flex items-center justify-center">
                      <Users className="w-6 h-6 text-orange-400" />
                    </div>
                    <BarChart3 className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="text-2xl font-bold text-white">{uniqueCustomers}</div>
                  <div className="text-sm text-gray-400 mt-1">Customers</div>
                </CardContent>
              </Card>
            </div>

            {/* Top Routes */}
            <Card className="bg-[#1a1f2e] border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Top Shipping Routes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {shipments.slice(0, 5).map((shipment: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded bg-purple-600/20 flex items-center justify-center text-purple-400 text-sm font-bold">
                          {idx + 1}
                        </div>
                        <div>
                          <div className="text-white text-sm">
                            {shipment.pol_port_name || 'Unknown'} → {shipment.pod_port_name || 'Unknown'}
                          </div>
                          <div className="text-gray-400 text-xs">{shipment.customer_name}</div>
                        </div>
                      </div>
                      <Badge className="bg-purple-600/20 text-purple-400 border-0">
                        {shipment.containers.length} containers
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">User Management</h2>
              <p className="text-gray-400">Manage user access and permissions</p>
            </div>

            <Card className="bg-[#1a1f2e] border-gray-800">
              <CardContent className="p-6">
                <div className="space-y-4">
                  {loadingUsers ? (
                    <div className="text-gray-400 text-center py-8">Loading users...</div>
                  ) : users.length === 0 ? (
                    <div className="text-gray-400 text-center py-8">No users found</div>
                  ) : (
                    users.map((user: any) => (
                      <div key={user.id} className="flex items-center justify-between p-4 bg-[#0f1419] rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white font-bold">
                            {(user.name || user.email || 'U')[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="text-white font-medium">{user.name || 'Unnamed User'}</div>
                            <div className="text-gray-400 text-sm">{user.email}</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className="bg-gray-700 text-gray-300 border-0">
                            {user.role || 'user'}
                          </Badge>
                          <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost" className="text-gray-400 hover:text-red-400">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}