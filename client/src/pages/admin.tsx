import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import ShipmentMap from "@/components/ShipmentMap";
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
  Loader2
} from "lucide-react";

export default function AdminPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedShipment, setSelectedShipment] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeSection, setActiveSection] = useState<"dashboard" | "tracking" | "shipments" | "users" | "logs" | "settings">("tracking");
  const [isImporting, setIsImporting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const itemsPerPage = 10;

  // Fetch all containers/shipments
  const { data: containers = [], isLoading: loadingContainers, refetch: refetchContainers } = useQuery({
    queryKey: ['/api/admin/containers'],
  });

  // Fetch all users
  const { data: users = [], isLoading: loadingUsers } = useQuery({
    queryKey: ['/api/admin/users'],
  });

  // Fetch API logs
  const { data: logs = [], isLoading: loadingLogs, refetch: refetchLogs } = useQuery({
    queryKey: ['/api/admin/logs'],
    refetchInterval: activeSection === 'logs' ? 2000 : false, // Auto-refresh logs every 2 seconds when viewing
  });

  // Clear data mutation
  const clearDataMutation = useMutation({
    mutationFn: async () => {
      setIsClearing(true);
      return await apiRequest('POST', '/api/admin/clear-data');
    },
    onSuccess: () => {
      toast({ 
        title: "Data Cleared", 
        description: "All container data has been cleared successfully" 
      });
      refetchContainers();
      refetchLogs();
      setIsClearing(false);
    },
    onError: (error) => {
      toast({ 
        title: "Failed to clear data", 
        description: error.message,
        variant: "destructive" 
      });
      setIsClearing(false);
    }
  });

  // Import Terminal 49 data mutation
  const importDataMutation = useMutation({
    mutationFn: async () => {
      setIsImporting(true);
      return await apiRequest('POST', '/api/admin/import-terminal49');
    },
    onSuccess: () => {
      toast({ 
        title: "Import Started", 
        description: "Terminal 49 data import has been initiated. Check logs for progress." 
      });
      refetchContainers();
      refetchLogs();
      setIsImporting(false);
    },
    onError: (error) => {
      toast({ 
        title: "Import failed", 
        description: error.message,
        variant: "destructive" 
      });
      setIsImporting(false);
    }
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

  // Pagination
  const totalPages = Math.ceil(filteredShipments.length / itemsPerPage);
  const paginatedShipments = filteredShipments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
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

  const formatTime = (dateString: string | null) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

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

  const getStatusColor = (status: string | null) => {
    switch(status) {
      case 'active': return 'text-green-400 bg-green-400/10';
      case 'completed': return 'text-blue-400 bg-blue-400/10';
      case 'hold': return 'text-yellow-400 bg-yellow-400/10';
      default: return 'text-gray-400 bg-gray-400/10';
    }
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
      case 'webhook': return <Bell className="w-3 h-3" />;
      case 'import': return <Download className="w-3 h-3" />;
      case 'error': return <AlertCircle className="w-3 h-3" />;
      default: return <FileText className="w-3 h-3" />;
    }
  };

  // Mock shipment events
  const getShipmentEvents = (shipment: any) => [
    { 
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), 
      event: "Loaded on vessel at origin port",
      location: shipment.pol_port_name || "Origin Port",
      icon: <Anchor className="w-4 h-4" />,
      status: "completed"
    },
    { 
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), 
      event: "Vessel departed",
      location: shipment.pol_port_name || "Origin Port",
      icon: <Ship className="w-4 h-4" />,
      status: "completed"
    },
    { 
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), 
      event: "In transit",
      location: "International Waters",
      icon: <Activity className="w-4 h-4" />,
      status: "active"
    },
    { 
      date: shipment.pod_eta_at ? new Date(shipment.pod_eta_at) : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), 
      event: "Expected arrival at destination",
      location: shipment.pod_port_name || "Destination Port",
      icon: <MapPin className="w-4 h-4" />,
      status: "pending"
    }
  ];

  return (
    <div className="min-h-screen bg-[#0f1419] flex">
      {/* Sidebar */}
      <div className="w-64 bg-[#1a1f2e] border-r border-gray-800 flex flex-col">
        {/* Logo */}
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center">
              <Ship className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">LDP Track</h1>
              <p className="text-xs text-gray-400">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <div className="space-y-1">
            <button
              onClick={() => setActiveSection("dashboard")}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                activeSection === "dashboard" 
                  ? "bg-orange-600/20 text-orange-400" 
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <Home className="w-5 h-5" />
              <span>Dashboard</span>
            </button>
            
            <button
              onClick={() => setActiveSection("tracking")}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                activeSection === "tracking" 
                  ? "bg-orange-600/20 text-orange-400" 
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <ContainerIcon className="w-5 h-5" />
              <span>Tracking</span>
            </button>
            
            <button
              onClick={() => setActiveSection("shipments")}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                activeSection === "shipments" 
                  ? "bg-orange-600/20 text-orange-400" 
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <Package className="w-5 h-5" />
              <span>Shipments</span>
            </button>
            
            <button
              onClick={() => setActiveSection("logs")}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                activeSection === "logs" 
                  ? "bg-orange-600/20 text-orange-400" 
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <Terminal className="w-5 h-5" />
              <span>API & Logs</span>
              {logs.length > 0 && (
                <Badge className="ml-auto bg-orange-600/20 text-orange-400 border-0 text-xs">
                  {logs.length}
                </Badge>
              )}
            </button>
            
            <button
              onClick={() => setActiveSection("users")}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                activeSection === "users" 
                  ? "bg-orange-600/20 text-orange-400" 
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <Users className="w-5 h-5" />
              <span>Users</span>
            </button>
            
            <button
              onClick={() => setActiveSection("settings")}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                activeSection === "settings" 
                  ? "bg-orange-600/20 text-orange-400" 
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </button>
          </div>
        </nav>

        {/* Bottom actions */}
        <div className="p-4 border-t border-gray-800">
          <a
            href="/"
            className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </a>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Tracking Section */}
        {activeSection === "tracking" && (
          <>
            <div className="w-96 bg-[#1a1f2e] border-r border-gray-800 flex flex-col">
              {/* Search */}
              <div className="p-4 border-b border-gray-800">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder="Track shipment"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-[#0f1419] border-gray-700 text-white placeholder-gray-500"
                  />
                </div>
              </div>

              {/* Shipments List */}
              <div className="flex-1 overflow-y-auto">
                {loadingContainers ? (
                  <div className="text-gray-400 text-center py-8">Loading...</div>
                ) : paginatedShipments.length === 0 ? (
                  <div className="text-gray-400 text-center py-8">No shipments found</div>
                ) : (
                  paginatedShipments.map((shipment: any) => (
                    <div
                      key={shipment.bol_number}
                      onClick={() => setSelectedShipment(shipment)}
                      className={`p-4 border-b border-gray-800 cursor-pointer transition-colors hover:bg-[#0f1419] ${
                        selectedShipment?.bol_number === shipment.bol_number ? 'bg-[#0f1419]' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="text-white font-medium text-sm">{shipment.bol_number}</div>
                          <div className="text-gray-400 text-xs mt-1">
                            {shipment.customer_name || 'Unknown Customer'}
                          </div>
                        </div>
                        <Badge className={`${getStatusColor(shipment.status)} border-0 text-xs`}>
                          {shipment.status || 'pending'}
                        </Badge>
                      </div>
                      
                      <div className="text-xs text-gray-500">
                        {shipment.pol_port_name} → {shipment.pod_port_name}
                      </div>
                      
                      <div className="flex items-center justify-between mt-2">
                        <div className="text-xs text-gray-400">
                          {shipment.containers.length} container(s)
                        </div>
                        <Button size="sm" className="h-6 px-2 text-xs bg-transparent hover:bg-gray-800 text-gray-400">
                          <Eye className="w-3 h-3 mr-1" />
                          View
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="p-4 border-t border-gray-800">
                  <div className="flex items-center justify-between">
                    <Button
                      size="sm"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="bg-gray-800 hover:bg-gray-700"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-sm text-gray-400">
                      Page {currentPage} of {totalPages}
                    </span>
                    <Button
                      size="sm"
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="bg-gray-800 hover:bg-gray-700"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Tracking Details */}
            <div className="flex-1 overflow-y-auto bg-[#0f1419]">
              {selectedShipment ? (
                <div className="p-6 space-y-6">
                  {/* Header */}
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-1">{selectedShipment.bol_number}</h2>
                    <p className="text-gray-400">{selectedShipment.customer_name}</p>
                  </div>

                  {/* Map */}
                  <ShipmentMap
                    origin={{ lat: 0, lng: 0, name: selectedShipment.pol_port_name || "Origin" }}
                    destination={{ lat: 0, lng: 0, name: selectedShipment.pod_port_name || "Destination" }}
                    currentLocation={{ lat: 0, lng: 0 }}
                  />

                  {/* Shipment Info */}
                  <div className="grid grid-cols-4 gap-4">
                    <Card className="bg-[#1a1f2e] border-gray-800">
                      <CardContent className="p-4">
                        <div className="text-xs text-gray-400 mb-1">Origin Port</div>
                        <div className="text-sm text-white font-medium">{selectedShipment.pol_port_name || 'N/A'}</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-[#1a1f2e] border-gray-800">
                      <CardContent className="p-4">
                        <div className="text-xs text-gray-400 mb-1">Destination Port</div>
                        <div className="text-sm text-white font-medium">{selectedShipment.pod_port_name || 'N/A'}</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-[#1a1f2e] border-gray-800">
                      <CardContent className="p-4">
                        <div className="text-xs text-gray-400 mb-1">ETA</div>
                        <div className="text-sm text-white font-medium">{formatDate(selectedShipment.pod_eta_at)}</div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-[#1a1f2e] border-gray-800">
                      <CardContent className="p-4">
                        <div className="text-xs text-gray-400 mb-1">Status</div>
                        <Badge className={`${getStatusColor(selectedShipment.status)} border-0`}>
                          {selectedShipment.status || 'pending'}
                        </Badge>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Shipment Events */}
                  <Card className="bg-[#1a1f2e] border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-white text-lg">Shipment Events</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {getShipmentEvents(selectedShipment).map((event, idx) => (
                          <div key={idx} className="flex items-start space-x-3">
                            <div className={`mt-1 ${
                              event.status === 'completed' ? 'text-green-400' :
                              event.status === 'active' ? 'text-yellow-400' :
                              'text-gray-400'
                            }`}>
                              {event.icon}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <div className="text-white text-sm font-medium">{event.event}</div>
                                <div className="text-xs text-gray-400">
                                  {formatDate(event.date.toISOString())} {formatTime(event.date.toISOString())}
                                </div>
                              </div>
                              <div className="text-xs text-gray-400 mt-1">{event.location}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Containers */}
                  <Card className="bg-[#1a1f2e] border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-white text-lg">
                        Containers ({selectedShipment.containers.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-gray-800">
                              <th className="text-left py-2 text-xs font-medium text-gray-400 uppercase">Container #</th>
                              <th className="text-left py-2 text-xs font-medium text-gray-400 uppercase">Type</th>
                              <th className="text-left py-2 text-xs font-medium text-gray-400 uppercase">Last Free Day</th>
                              <th className="text-left py-2 text-xs font-medium text-gray-400 uppercase">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedShipment.containers.map((container: any) => (
                              <tr key={container.id} className="border-b border-gray-800/50">
                                <td className="py-2 text-sm text-orange-400 font-mono">
                                  {container.container_number}
                                </td>
                                <td className="py-2 text-sm text-gray-300">
                                  {container.equipment_type || 'N/A'}
                                </td>
                                <td className="py-2 text-sm text-gray-300">
                                  {formatDate(container.last_free_day_on)}
                                </td>
                                <td className="py-2">
                                  <Badge className="bg-green-400/10 text-green-400 border-0 text-xs">
                                    {container.available_for_pickup ? 'Available' : 'In Transit'}
                                  </Badge>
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
                    <Ship className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-400 mb-2">Select a shipment</h3>
                    <p className="text-sm text-gray-500">Choose a shipment from the left to track</p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* API & Logs Section */}
        {activeSection === "logs" && (
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white">API & Webhook Logs</h2>
                <div className="flex gap-2">
                  <Button
                    onClick={() => clearDataMutation.mutate()}
                    disabled={isClearing}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {isClearing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Clearing...
                      </>
                    ) : (
                      <>
                        <Trash className="w-4 h-4 mr-2" />
                        Clear Data
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={() => importDataMutation.mutate()}
                    disabled={isImporting}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isImporting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Importing...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-2" />
                        Import Terminal 49
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={() => refetchLogs()}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh Logs
                  </Button>
                </div>
              </div>
              
              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardContent className="p-4">
                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <div className="text-xs text-gray-400">Total Logs</div>
                      <div className="text-2xl font-bold text-white">{logs.length}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-400">API Calls</div>
                      <div className="text-2xl font-bold text-blue-400">
                        {logs.filter((l: any) => l.type === 'api').length}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-400">Webhooks</div>
                      <div className="text-2xl font-bold text-purple-400">
                        {logs.filter((l: any) => l.type === 'webhook').length}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-400">Errors</div>
                      <div className="text-2xl font-bold text-red-400">
                        {logs.filter((l: any) => l.type === 'error').length}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Logs List */}
            <Card className="bg-[#1a1f2e] border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Recent Activity</CardTitle>
                <CardDescription className="text-gray-400">
                  Real-time API calls, webhooks, and system events
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                  {loadingLogs ? (
                    <div className="text-gray-400 text-center py-8">Loading logs...</div>
                  ) : logs.length === 0 ? (
                    <div className="text-gray-400 text-center py-8">No logs available</div>
                  ) : (
                    logs.map((log: any, idx: number) => (
                      <div key={idx} className="p-3 bg-[#0f1419] rounded-lg">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-2">
                            <Badge className={`${getLogTypeColor(log.type)} border-0 text-xs flex items-center gap-1`}>
                              {getLogIcon(log.type)}
                              {log.type}
                            </Badge>
                            <div>
                              <div className="text-sm text-white font-medium">
                                {log.method && `${log.method} `}
                                {log.path || log.message}
                              </div>
                              {log.status && (
                                <Badge className={`${
                                  log.status >= 200 && log.status < 300 ? 'bg-green-400/10 text-green-400' :
                                  log.status >= 400 ? 'bg-red-400/10 text-red-400' :
                                  'bg-yellow-400/10 text-yellow-400'
                                } border-0 text-xs mt-1`}>
                                  Status: {log.status}
                                </Badge>
                              )}
                              {log.data && (
                                <div className="mt-2 p-2 bg-gray-900 rounded text-xs text-gray-400 font-mono overflow-x-auto">
                                  <pre>{JSON.stringify(log.data, null, 2)}</pre>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDateTime(log.timestamp)}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Dashboard Section */}
        {activeSection === "dashboard" && (
          <div className="flex-1 p-6 overflow-y-auto">
            <h2 className="text-2xl font-bold text-white mb-6">Dashboard Overview</h2>
            
            {/* Stats Cards */}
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

            {/* Recent Shipments */}
            <Card className="bg-[#1a1f2e] border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Recent Shipments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {shipments.slice(0, 5).map((shipment: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-[#0f1419] rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded bg-orange-600/20 flex items-center justify-center text-orange-400 font-bold">
                          {idx + 1}
                        </div>
                        <div>
                          <div className="text-white text-sm font-medium">{shipment.bol_number}</div>
                          <div className="text-gray-400 text-xs">
                            {shipment.pol_port_name} → {shipment.pod_port_name}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={`${getStatusColor(shipment.status)} border-0`}>
                          {shipment.status || 'pending'}
                        </Badge>
                        <Badge className="bg-purple-600/20 text-purple-400 border-0">
                          {shipment.containers.length} containers
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Other sections */}
        {activeSection === "shipments" && (
          <div className="flex-1 p-6 overflow-y-auto">
            <h2 className="text-2xl font-bold text-white mb-6">All Shipments</h2>
            <Card className="bg-[#1a1f2e] border-gray-800">
              <CardContent className="p-6">
                <div className="text-gray-400 text-center py-8">
                  Shipments management view - Under construction
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeSection === "users" && (
          <div className="flex-1 p-6 overflow-y-auto">
            <h2 className="text-2xl font-bold text-white mb-6">User Management</h2>
            <Card className="bg-[#1a1f2e] border-gray-800">
              <CardContent className="p-6">
                <div className="space-y-4">
                  {users.map((user: any) => (
                    <div key={user.id} className="flex items-center justify-between p-4 bg-[#0f1419] rounded-lg">
                      <div>
                        <div className="text-white font-medium">{user.name || 'Unnamed User'}</div>
                        <div className="text-gray-400 text-sm">{user.email}</div>
                      </div>
                      <Badge className="bg-gray-700 text-gray-300 border-0">
                        {user.role || 'user'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeSection === "settings" && (
          <div className="flex-1 p-6 overflow-y-auto">
            <h2 className="text-2xl font-bold text-white mb-6">Settings</h2>
            <Card className="bg-[#1a1f2e] border-gray-800">
              <CardContent className="p-6">
                <div className="text-gray-400 text-center py-8">
                  Settings panel - Under construction
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}