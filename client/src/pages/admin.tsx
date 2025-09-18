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
import AllEvents from "@/components/AllEvents";
import UserManagement from "@/components/UserManagement";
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
  Truck,
  Navigation
} from "lucide-react";

export default function AdminPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedShipment, setSelectedShipment] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeSection, setActiveSection] = useState<"dashboard" | "containers" | "shipments" | "users" | "logs" | "debug" | "settings">("dashboard");
  const [isImporting, setIsImporting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [isExporting, setIsExporting] = useState(false);
  const itemsPerPage = 10;
  const [apiLogsTab, setApiLogsTab] = useState<'all' | 'webhook_activity' | 'webhook_status'>('all');
  const [expandedWebhooks, setExpandedWebhooks] = useState<Set<string>>(new Set());

  // Helper function to toggle expanded webhook
  const toggleWebhookExpanded = (webhookId: string) => {
    const newExpanded = new Set(expandedWebhooks);
    if (newExpanded.has(webhookId)) {
      newExpanded.delete(webhookId);
    } else {
      newExpanded.add(webhookId);
    }
    setExpandedWebhooks(newExpanded);
  };
  
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('sessionId'));
  const [loginEmail, setLoginEmail] = useState('admin@ldplogistic.com');
  const [loginPassword, setLoginPassword] = useState('admin123');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Fetch all containers/shipments
  const { data: containers = [], isLoading: loadingContainers, refetch: refetchContainers } = useQuery<any[]>({
    queryKey: ['/api/admin/containers'],
    enabled: isAuthenticated, // Only fetch when authenticated
  });

  // Fetch all users
  const { data: users = [], isLoading: loadingUsers } = useQuery<any[]>({
    queryKey: ['/api/admin/users'],
    enabled: isAuthenticated, // Only fetch when authenticated
  });

  // Fetch API logs
  const { data: logs = [], isLoading: loadingLogs, refetch: refetchLogs } = useQuery<any[]>({
    queryKey: ['/api/admin/logs'],
    refetchInterval: activeSection === 'logs' ? 2000 : false, // Auto-refresh logs every 2 seconds when viewing
    enabled: isAuthenticated, // Only fetch when authenticated
  });

  // Fetch webhook logs
  const { data: webhookLogs = [], isLoading: loadingWebhookLogs, refetch: refetchWebhookLogs } = useQuery<any[]>({
    queryKey: ['/api/webhooks/logs'],
    refetchInterval: activeSection === 'logs' && apiLogsTab === 'webhook_activity' ? 3000 : false, // Auto-refresh every 3 seconds when viewing webhook activity
    enabled: isAuthenticated, // Only fetch when authenticated
  });

  // Fetch dashboard metrics
  const { data: metrics = {}, isLoading: loadingMetrics } = useQuery<any>({
    queryKey: ['/api/admin/metrics'],
    refetchInterval: activeSection === 'dashboard' ? 5000 : false, // Auto-refresh metrics every 5 seconds when viewing dashboard
    enabled: isAuthenticated && activeSection === 'dashboard', // Only fetch when authenticated and viewing dashboard
  });

  // Fetch debug info about containers without events
  const { data: debugInfo = {}, isLoading: loadingDebugInfo, error: debugError, refetch: refetchDebugInfo } = useQuery<any>({
    queryKey: ['/api/admin/containers/debug'],
    refetchInterval: activeSection === 'debug' ? 10000 : false, // Auto-refresh debug info every 10 seconds when viewing debug
    enabled: isAuthenticated && activeSection === 'debug', // Only fetch when authenticated and viewing debug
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

  // Utility functions moved before usage
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatEventDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })
    };
  };

  // Function to determine shipment status
  const getShipmentStatus = (shipment: any) => {
    const container = shipment.containers[0] || shipment;
    
    if (container.pod_ata_at) {
      return 'delivered';
    } else if (container.pod_full_out_at) {
      return 'full_out';
    } else if (container.empty_terminated_at) {
      return 'empty_terminated';
    } else if (container.available_for_pickup) {
      return 'available_pickup';
    } else if (container.pod_eta_at && new Date(container.pod_eta_at) > new Date()) {
      return 'in_transit';
    } else if (container.pod_eta_at && new Date(container.pod_eta_at) < new Date()) {
      return 'overdue';
    } else {
      return 'unknown';
    }
  };

  const getStatusIcon = (status: string | null) => {
    switch(status?.toLowerCase()) {
      case 'active': 
      case 'in transit':
      case 'on ship': return <Activity className="w-3 h-3" />;
      case 'completed': 
      case 'delivered':
      case 'discharged': return <Package className="w-3 h-3" />;
      case 'hold': 
      case 'on hold': return <Clock className="w-3 h-3" />;
      case 'available':
      case 'ready for pickup': return <Truck className="w-3 h-3" />;
      default: return <Ship className="w-3 h-3" />;
    }
  };

  const getEventIcon = (eventType: string) => {
    const type = eventType?.toLowerCase() || '';
    if (type.includes('vessel') && type.includes('depart')) return '🚢';
    if (type.includes('vessel') && type.includes('load')) return '⚓';
    if (type.includes('tranship') || type.includes('transit')) return '⚡';
    if (type.includes('arrival') || type.includes('arrive')) return '📍';
    return '📦';
  };

  const formatEquipmentType = (equipmentType: string) => {
    const typeMapping: { [key: string]: string } = {
      'dry': '40\' Dry Van',
      'reefer': '40\' Reefer',
      'open_top': '40\' Open Top',
      'flat_rack': '40\' Flat Rack',
      'tank': '40\' Tank',
      'high_cube': '40\' High Cube'
    };
    return typeMapping[equipmentType] || equipmentType;
  };

  const handleExportCSV = async () => {
    try {
      setIsExporting(true);
      console.log('Starting CSV export...');
      
      const response = await fetch('/api/export/containers');
      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to export data: ${response.status} - ${errorText}`);
      }
      
      const blob = await response.blob();
      console.log('Blob size:', blob.size, 'bytes');
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      const timestamp = new Date().toISOString().split('T')[0];
      a.download = `container_export_${timestamp}.csv`;
      
      // Add to DOM and click
      document.body.appendChild(a);
      console.log('Triggering download...');
      a.click();
      
      // Cleanup
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }, 100);
      
      console.log('CSV export completed successfully');
      alert('CSV export completed! Check your downloads folder.');
      
    } catch (error) {
      console.error('Error exporting CSV:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert(`Error exporting CSV: ${errorMessage}`);
    } finally {
      setIsExporting(false);
    }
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
    switch(status?.toLowerCase()) {
      case 'active': 
      case 'in transit':
      case 'on ship': return 'text-green-400 bg-green-400/10';
      case 'completed': 
      case 'delivered':
      case 'discharged': return 'text-blue-400 bg-blue-400/10';
      case 'hold': 
      case 'on hold': return 'text-yellow-400 bg-yellow-400/10';
      case 'cancelled': return 'text-red-400 bg-red-400/10';
      case 'available':
      case 'ready for pickup': return 'text-purple-400 bg-purple-400/10';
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
  
  // Filter shipments based on search and status
  const filteredShipments = shipments.filter((shipment: any) => {
    const matchesSearch = searchTerm === "" || 
      shipment.bol_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.destination_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const shipmentStatus = getShipmentStatus(shipment);
    const matchesStatus = filterStatus === "all" || shipmentStatus === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredShipments.length / itemsPerPage);
  const paginatedShipments = filteredShipments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Calculate stats with accurate status detection
  const statusCounts = shipments.reduce((acc: Record<string, number>, shipment: any) => {
    const status = getShipmentStatus(shipment);
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const activeShipments = statusCounts.in_transit || 0;
  const deliveredShipments = statusCounts.delivered || 0;
  const overdueShipments = statusCounts.overdue || 0;
  const totalContainers = metrics?.totalContainers || containers.length;
  const totalShipmentsMetric = metrics?.totalShipments || shipments.length;
  const availablePickups = containers.filter((c: any) => c.available_for_pickup).length;
  const uniqueCustomers = Array.from(new Set(containers.map((c: any) => c.customer_name))).length;

  // Login handler
  const handleLogin = async () => {
    try {
      setIsLoggingIn(true);
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('sessionId', data.sessionId);
        localStorage.setItem('userRole', data.user.role);
        setIsAuthenticated(true);
        toast({ title: "Login successful", description: "Welcome to the admin panel" });
        // Refresh all queries after login
        queryClient.invalidateQueries();
      } else {
        const error = await response.json();
        toast({ 
          title: "Login failed", 
          description: error.error || "Invalid credentials",
          variant: "destructive" 
        });
      }
    } catch (error) {
      toast({ 
        title: "Login error", 
        description: "Failed to connect to server",
        variant: "destructive" 
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('sessionId');
    localStorage.removeItem('userRole');
    setIsAuthenticated(false);
    toast({ title: "Logged out", description: "You have been logged out" });
  };

  // Show login form if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0f1419] flex items-center justify-center">
        <Card className="w-full max-w-md bg-[#1a1f2e] border-gray-800">
          <CardHeader>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-600 to-red-600 flex items-center justify-center">
                <Ship className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-white">LDP Track Admin</CardTitle>
                <CardDescription className="text-gray-400">Sign in to access the admin panel</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0f1419] border border-gray-700 rounded-lg text-white"
                  placeholder="Enter your email"
                  disabled={isLoggingIn}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Password</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0f1419] border border-gray-700 rounded-lg text-white"
                  placeholder="Enter your password"
                  disabled={isLoggingIn}
                  onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                />
              </div>
              <Button 
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="w-full bg-orange-600 hover:bg-orange-700"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
              <div className="text-xs text-gray-500 text-center">
                Test credentials: admin@ldplogistic.com / admin123
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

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
              onClick={() => setActiveSection("containers")}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                activeSection === "containers" 
                  ? "bg-orange-600/20 text-orange-400" 
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <ContainerIcon className="w-5 h-5" />
              <span>Container Tracking</span>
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
              onClick={() => setActiveSection("debug")}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                activeSection === "debug" 
                  ? "bg-orange-600/20 text-orange-400" 
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`}
            >
              <AlertCircle className="w-5 h-5" />
              <span>Debug Events</span>
              {debugInfo.statistics?.containersWithoutEvents > 0 && (
                <Badge className="ml-auto bg-red-600/20 text-red-400 border-0 text-xs">
                  {debugInfo.statistics.containersWithoutEvents}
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
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">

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
              
              {/* Tabs */}
              <div className="flex space-x-1 mb-4">
                <button
                  onClick={() => setApiLogsTab('all')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    apiLogsTab === 'all' 
                      ? 'bg-orange-600/20 text-orange-400' 
                      : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  All Logs
                </button>
                <button
                  onClick={() => setApiLogsTab('webhook_activity')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    apiLogsTab === 'webhook_activity' 
                      ? 'bg-orange-600/20 text-orange-400' 
                      : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  Webhook Activity
                </button>
                <button
                  onClick={() => setApiLogsTab('webhook_status')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    apiLogsTab === 'webhook_status' 
                      ? 'bg-orange-600/20 text-orange-400' 
                      : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  Webhook Status
                </button>
              </div>
              
              {/* Stats Card - Only show for All Logs and Webhook Activity */}
              {(apiLogsTab === 'all' || apiLogsTab === 'webhook_activity') && (
                <Card className="bg-[#1a1f2e] border-gray-800 mb-6">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-4 gap-4">
                      <div>
                        <div className="text-xs text-gray-400">
                          {apiLogsTab === 'all' ? 'Total Logs' : 'Total Webhooks'}
                        </div>
                        <div className="text-2xl font-bold text-white">
                          {apiLogsTab === 'all' 
                            ? logs.length 
                            : logs.filter((l: any) => l.type === 'webhook').length}
                        </div>
                      </div>
                      {apiLogsTab === 'all' && (
                        <>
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
                        </>
                      )}
                      {apiLogsTab === 'webhook_activity' && (
                        <>
                          <div>
                            <div className="text-xs text-gray-400">Successful</div>
                            <div className="text-2xl font-bold text-green-400">
                              {logs.filter((l: any) => 
                                l.type === 'webhook' && l.status >= 200 && l.status < 300
                              ).length}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-gray-400">Failed</div>
                            <div className="text-2xl font-bold text-red-400">
                              {logs.filter((l: any) => 
                                l.type === 'webhook' && l.status >= 400
                              ).length}
                            </div>
                          </div>
                        </>
                      )}
                      <div>
                        <div className="text-xs text-gray-400">Errors</div>
                        <div className="text-2xl font-bold text-red-400">
                          {apiLogsTab === 'all' 
                            ? logs.filter((l: any) => l.type === 'error').length
                            : logs.filter((l: any) => 
                                l.type === 'webhook' && l.status >= 400
                              ).length}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Tab Content */}
            {apiLogsTab === 'all' && (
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
            )}

            {apiLogsTab === 'webhook_activity' && (
              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardHeader>
                  <CardTitle className="text-white">Webhook Activity</CardTitle>
                  <CardDescription className="text-gray-400">
                    Terminal49 webhook payloads and extracted details
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-[700px] overflow-y-auto">
                    {loadingWebhookLogs ? (
                      <div className="text-gray-400 text-center py-8">Loading webhook activity...</div>
                    ) : webhookLogs.length === 0 ? (
                      <div className="text-gray-400 text-center py-8">No webhook activity available</div>
                    ) : (
                      <div className="space-y-3">
                        {/* Table Header */}
                        <div className="grid grid-cols-12 gap-4 text-xs font-medium text-gray-400 border-b border-gray-700 pb-2">
                          <div className="col-span-2">Timestamp</div>
                          <div className="col-span-2">Shipment #</div>
                          <div className="col-span-2">Container #</div>
                          <div className="col-span-2">Status</div>
                          <div className="col-span-2">Event Type</div>
                          <div className="col-span-2">Actions</div>
                        </div>
                        
                        {/* Table Rows */}
                        {webhookLogs.map((webhook: any) => (
                          <div key={webhook.id} className="space-y-2">
                            {/* Main Row */}
                            <div className="grid grid-cols-12 gap-4 p-3 bg-[#0f1419] rounded-lg hover:bg-[#1a1f2e] transition-colors">
                              <div className="col-span-2 text-xs text-gray-300">
                                {formatDateTime(webhook.created_at)}
                              </div>
                              <div className="col-span-2 text-xs">
                                <span className="text-white font-medium">
                                  {webhook.shipment_number || '-'}
                                </span>
                              </div>
                              <div className="col-span-2 text-xs">
                                <span className="text-white font-medium">
                                  {webhook.container_number || '-'}
                                </span>
                              </div>
                              <div className="col-span-2 text-xs">
                                {webhook.status ? (
                                  <Badge className="bg-blue-400/10 text-blue-400 border-0 text-xs">
                                    {webhook.status}
                                  </Badge>
                                ) : (
                                  <span className="text-gray-500">-</span>
                                )}
                              </div>
                              <div className="col-span-2 text-xs">
                                {webhook.event_type ? (
                                  <Badge className="bg-purple-400/10 text-purple-400 border-0 text-xs">
                                    {webhook.event_type}
                                  </Badge>
                                ) : (
                                  <span className="text-gray-500">-</span>
                                )}
                              </div>
                              <div className="col-span-2">
                                <button
                                  onClick={() => toggleWebhookExpanded(webhook.id)}
                                  className="text-xs px-3 py-1 bg-orange-600/20 text-orange-400 rounded hover:bg-orange-600/30 transition-colors"
                                  data-testid={`button-expand-${webhook.id}`}
                                >
                                  {expandedWebhooks.has(webhook.id) ? 'Hide JSON' : 'View JSON'}
                                </button>
                              </div>
                            </div>
                            
                            {/* Expanded JSON Payload */}
                            {expandedWebhooks.has(webhook.id) && (
                              <div className="bg-[#0d1117] rounded-lg p-4 border border-gray-700">
                                <div className="flex items-center justify-between mb-3">
                                  <h4 className="text-sm font-medium text-white">Full JSON Payload</h4>
                                  <div className="text-xs text-gray-400">
                                    Processing Time: {webhook.processing_time_ms}ms
                                  </div>
                                </div>
                                <div className="text-xs text-gray-300 font-mono bg-black rounded p-3 overflow-x-auto max-h-96 overflow-y-auto">
                                  <pre>{JSON.stringify(webhook.payload, null, 2)}</pre>
                                </div>
                                <div className="mt-3 text-xs text-gray-400 grid grid-cols-3 gap-4">
                                  <div>
                                    <span className="text-gray-500">Source IP:</span>
                                    <span className="ml-1 text-gray-300">{webhook.source_ip}</span>
                                  </div>
                                  <div>
                                    <span className="text-gray-500">User Agent:</span>
                                    <span className="ml-1 text-gray-300">{webhook.user_agent}</span>
                                  </div>
                                  <div>
                                    <span className="text-gray-500">Resource Type:</span>
                                    <span className="ml-1 text-gray-300">{webhook.resource_type || 'N/A'}</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {apiLogsTab === 'webhook_status' && (
              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardHeader>
                  <CardTitle className="text-white">Webhook Configuration Status</CardTitle>
                  <CardDescription className="text-gray-400">
                    Current webhook endpoints and their configuration
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Webhook Endpoints List */}
                    <div className="space-y-3">
                      <div className="p-4 bg-[#0f1419] rounded-lg">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-lg bg-green-600/20 flex items-center justify-center">
                              <Activity className="w-5 h-5 text-green-400" />
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-white">
                                Container Updates
                              </div>
                              <div className="text-xs text-gray-400">
                                /api/webhooks/container-update
                              </div>
                            </div>
                          </div>
                          <Badge className="bg-green-400/10 text-green-400 border-0">
                            Active
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-gray-500">Last Received:</span>
                            <span className="ml-1 text-gray-300">
                              {logs.filter((l: any) => l.type === 'webhook').length > 0 
                                ? formatDateTime(logs.filter((l: any) => l.type === 'webhook')[0].timestamp)
                                : 'Never'}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500">Total Calls:</span>
                            <span className="ml-1 text-gray-300">
                              {logs.filter((l: any) => l.type === 'webhook').length}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 bg-[#0f1419] rounded-lg">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center">
                              <Ship className="w-5 h-5 text-blue-400" />
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-white">
                                Vessel Tracking
                              </div>
                              <div className="text-xs text-gray-400">
                                /api/webhooks/vessel-update
                              </div>
                            </div>
                          </div>
                          <Badge className="bg-green-400/10 text-green-400 border-0">
                            Active
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-gray-500">Last Received:</span>
                            <span className="ml-1 text-gray-300">2 hours ago</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Success Rate:</span>
                            <span className="ml-1 text-gray-300">98.5%</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 bg-[#0f1419] rounded-lg">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-lg bg-yellow-600/20 flex items-center justify-center">
                              <AlertCircle className="w-5 h-5 text-yellow-400" />
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-white">
                                Port Events
                              </div>
                              <div className="text-xs text-gray-400">
                                /api/webhooks/port-events
                              </div>
                            </div>
                          </div>
                          <Badge className="bg-yellow-400/10 text-yellow-400 border-0">
                            Pending Setup
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-gray-500">Status:</span>
                            <span className="ml-1 text-gray-300">Awaiting configuration</span>
                          </div>
                          <div>
                            <span className="text-gray-500">Required Action:</span>
                            <span className="ml-1 text-gray-300">Configure endpoint</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Webhook Configuration Info */}
                    <div className="mt-6 p-4 bg-gray-900/50 rounded-lg">
                      <h4 className="text-sm font-semibold text-white mb-3">Webhook Configuration</h4>
                      <div className="space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500">Base URL:</span>
                          <code className="text-gray-300 bg-gray-800 px-2 py-1 rounded">
                            {window.location.origin}/api/webhooks
                          </code>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500">Authentication:</span>
                          <span className="text-gray-300">Bearer Token</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500">Retry Policy:</span>
                          <span className="text-gray-300">3 attempts with exponential backoff</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Dashboard Section */}
        {activeSection === "dashboard" && (
          <div className="flex-1 p-6 overflow-y-auto">
            <h2 className="text-2xl font-bold text-white mb-6">Dashboard Overview</h2>
            
            {/* Webhook Activity Card */}
            {metrics?.webhookActivity && (
              <Card className="bg-[#1a1f2e] border-gray-800 mb-6">
                <CardHeader>
                  <CardTitle className="text-white flex items-center justify-between">
                    <span className="flex items-center">
                      <Activity className="w-5 h-5 mr-2 text-orange-400" />
                      Webhook Activity (Last 24 Hours)
                    </span>
                    <Badge className="bg-orange-600/20 text-orange-400 border-0">
                      {metrics.webhookActivity.total} events
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="bg-gray-900/50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-green-400">{metrics.webhookActivity.creates}</div>
                      <div className="text-xs text-gray-400">Created</div>
                    </div>
                    <div className="bg-gray-900/50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-blue-400">{metrics.webhookActivity.updates}</div>
                      <div className="text-xs text-gray-400">Updated</div>
                    </div>
                    <div className="bg-gray-900/50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-purple-400">{metrics.webhookActivity.statusChanges}</div>
                      <div className="text-xs text-gray-400">Status Changes</div>
                    </div>
                  </div>
                  
                  {metrics.recentWebhooks && metrics.recentWebhooks.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-2">Recent Updates</h4>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {metrics.recentWebhooks.map((webhook: any, idx: number) => (
                          <div key={idx} className="flex items-center justify-between p-2 bg-gray-900/30 rounded text-xs">
                            <span className="text-gray-300">{webhook.message}</span>
                            <span className="text-gray-500">
                              {new Date(webhook.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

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
                  <div className="text-2xl font-bold text-white">{totalShipmentsMetric}</div>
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
                      <RefreshCw className="w-6 h-6 text-orange-400" />
                    </div>
                    <BarChart3 className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="text-2xl font-bold text-white">{metrics?.recentlyUpdatedShipments || 0}</div>
                  <div className="text-sm text-gray-400 mt-1">Recently Updated</div>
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

        {/* Shipments Section - Exact Container Tracking Dashboard Layout */}
        {activeSection === "shipments" && (
          <>
            {/* Stats Bar */}
            <div className="flex-1 flex flex-col">
              <div className="bg-[#1a1f2e] border-b border-gray-800 px-6 py-4">
                <div className="grid grid-cols-6 gap-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-600/20 flex items-center justify-center">
                      <Package className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <div className="text-lg font-bold text-white">{totalContainers}</div>
                      <div className="text-xs text-gray-400">Total Containers</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-gray-600/20 flex items-center justify-center">
                      <Ship className="w-5 h-5 text-gray-400" />
                    </div>
                    <div>
                      <div className="text-lg font-bold text-white">{shipments.length}</div>
                      <div className="text-xs text-gray-400">Total Shipments</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-green-600/20 flex items-center justify-center">
                      <Activity className="w-5 h-5 text-green-400" />
                    </div>
                    <div>
                      <div className="text-lg font-bold text-white">{activeShipments}</div>
                      <div className="text-xs text-gray-400">In Transit</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center">
                      <Package className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <div className="text-lg font-bold text-white">{deliveredShipments}</div>
                      <div className="text-xs text-gray-400">Delivered</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-red-600/20 flex items-center justify-center">
                      <Clock className="w-5 h-5 text-red-400" />
                    </div>
                    <div>
                      <div className="text-lg font-bold text-white">{overdueShipments}</div>
                      <div className="text-xs text-gray-400">Overdue</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-orange-600/20 flex items-center justify-center">
                      <Truck className="w-5 h-5 text-orange-400" />
                    </div>
                    <div>
                      <div className="text-lg font-bold text-white">{availablePickups}</div>
                      <div className="text-xs text-gray-400">Available for Pickup</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Content Area */}
              <div className="flex flex-1">
                {/* Sidebar - Shipments List */}
                <div className="w-96 bg-[#1a1f2e] border-r border-gray-800 overflow-y-auto">
                  <div className="p-4 border-b border-gray-800 space-y-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        type="text"
                        placeholder="Search by shipment, customer..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-[#0f1419] border-gray-700 text-white placeholder-gray-500 h-9 text-sm"
                      />
                    </div>
                    
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0f1419] border border-gray-700 rounded-lg text-white text-sm"
                      data-testid="select-status-filter"
                    >
                      <option value="all">All Status</option>
                      <option value="in_transit">In Transit</option>
                      <option value="delivered">Delivered</option>
                      <option value="overdue">Overdue</option>
                      <option value="available_pickup">Available for Pickup</option>
                      <option value="full_out">Full Out</option>
                      <option value="empty_terminated">Empty Terminated</option>
                      <option value="unknown">Unknown</option>
                    </select>
                  </div>

                  <div className="p-4 space-y-3">
                    {loadingContainers ? (
                      <div className="text-gray-400 text-center py-8">Loading shipments...</div>
                    ) : filteredShipments.length === 0 ? (
                      <div className="text-gray-400 text-center py-8">No shipments found</div>
                    ) : (
                      filteredShipments.map((shipment: any) => (
                        <Card 
                          key={shipment.bol_number}
                          className={`bg-[#0f1419] border-gray-800 cursor-pointer transition-all hover:border-blue-600/50 ${
                            selectedShipment?.bol_number === shipment.bol_number ? 'border-blue-600' : ''
                          }`}
                          onClick={() => setSelectedShipment(shipment)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <div className="text-white font-medium text-sm mb-1">
                                  {shipment.bol_number}
                                  {shipment.reference_numbers && shipment.reference_numbers.length > 0 && (
                                    <span className="text-gray-400 text-xs ml-2">
                                      ({shipment.reference_numbers.join(', ')})
                                    </span>
                                  )}
                                </div>
                                <div className="text-gray-400 text-xs">{shipment.customer_name || 'Unknown Customer'}</div>
                              </div>
                              <Badge className={`${getStatusColor(shipment.status)} border-0 text-xs flex items-center gap-1`}>
                                {getStatusIcon(shipment.status)}
                                {shipment.status || 'pending'}
                              </Badge>
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center text-xs text-gray-400">
                                <Ship className="w-3 h-3 mr-2 text-blue-400" />
                                <span className="truncate">{shipment.shipping_line_name || 'N/A'}</span>
                              </div>
                              
                              <div className="flex items-center text-xs text-gray-400">
                                <MapPin className="w-3 h-3 mr-2 text-green-400" />
                                <span className="truncate">
                                  {shipment.pol_port_name || 'N/A'} → {shipment.pod_port_name || 'N/A'}
                                </span>
                              </div>
                              
                              <div className="flex items-center text-xs text-gray-400">
                                <Calendar className="w-3 h-3 mr-2 text-orange-400" />
                                <span>ETA: {formatDate(shipment.pod_eta_at)}</span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-800">
                              <div className="flex items-center text-xs text-gray-400">
                                <Package className="w-3 h-3 mr-1" />
                                <span>{shipment.containers.length} containers</span>
                              </div>
                              <Button 
                                size="sm" 
                                className="h-6 px-2 bg-blue-600 hover:bg-blue-700 text-xs"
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
                      {/* Shipment Header */}
                      <div className="mb-6">
                        <div className="flex items-center justify-between mb-4">
                          <h2 className="text-2xl font-bold text-white">Shipment Details</h2>
                          <Badge className={`${getStatusColor(selectedShipment.status)} border-0`}>
                            {selectedShipment.status || 'pending'}
                          </Badge>
                        </div>
                        <div className="text-gray-400 text-sm mb-2">
                          <span>Shipment: {selectedShipment.bol_number}</span>
                        </div>
                        <div className="text-gray-400 text-sm">
                          Customer: {selectedShipment.customer_name || 'Unknown'}
                        </div>
                      </div>

                      {/* Map */}
                      <div className="mb-6">
                        <ShipmentMap
                          shipment={selectedShipment}
                          route={{
                            ports: [
                              {
                                name: selectedShipment.pol_port_name || "Origin",
                                type: 'origin'
                              },
                              {
                                name: selectedShipment.pod_port_name || "Destination",
                                type: 'destination'
                              }
                            ]
                          }}
                        />
                      </div>

                      {/* Shipment Info Cards */}
                      <div className="grid grid-cols-4 gap-4 mb-6">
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
                            <div className="text-xs text-gray-400 mb-1">Carrier</div>
                            <div className="text-sm text-white font-medium">{selectedShipment.shipping_line_name || 'N/A'}</div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Events Component */}
                      <AllEvents 
                        shipmentId={selectedShipment.shipment_id || selectedShipment.bol_number}
                      />

                      {/* Containers Table */}
                      <Card className="bg-[#1a1f2e] border-gray-800 mt-6">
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
                                      {formatEquipmentType(container.equipment_type) || 'N/A'}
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
                        <p className="text-sm text-gray-500">Choose a shipment from the left sidebar to view details</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {activeSection === "users" && (
          <div className="flex-1 p-6 overflow-y-auto">
            <UserManagement />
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

        {activeSection === "debug" && (
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white">Debug Events - Containers Without Events</h2>
                <Button
                  onClick={() => refetchDebugInfo()}
                  className="bg-blue-600 hover:bg-blue-700"
                  data-testid="button-refresh-debug"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </Button>
              </div>
              
              {loadingDebugInfo ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-orange-400" />
                  <span className="ml-2 text-gray-400">Loading debug information...</span>
                </div>
              ) : debugError ? (
                <Card className="bg-[#1a1f2e] border-red-800">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
                      <p className="text-red-400 font-medium">Failed to load debug information</p>
                      <p className="text-sm text-gray-400 mt-2">
                        {debugError instanceof Error ? debugError.message : 'An error occurred while fetching debug data'}
                      </p>
                      <Button
                        onClick={() => refetchDebugInfo()}
                        className="bg-red-600 hover:bg-red-700 mt-4"
                        data-testid="button-retry-debug"
                      >
                        Try Again
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Statistics Cards */}
                  <div className="grid grid-cols-4 gap-4 mb-6">
                    <Card className="bg-[#1a1f2e] border-gray-800">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-lg bg-purple-600/20 flex items-center justify-center">
                            <Package className="w-5 h-5 text-purple-400" />
                          </div>
                          <div>
                            <div className="text-lg font-bold text-white" data-testid="text-total-containers">
                              {debugInfo.statistics?.totalContainers || 0}
                            </div>
                            <div className="text-xs text-gray-400">Total Containers</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-[#1a1f2e] border-gray-800">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-lg bg-green-600/20 flex items-center justify-center">
                            <CheckCircle className="w-5 h-5 text-green-400" />
                          </div>
                          <div>
                            <div className="text-lg font-bold text-white" data-testid="text-containers-with-events">
                              {debugInfo.statistics?.containersWithEvents || 0}
                            </div>
                            <div className="text-xs text-gray-400">With Events</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-[#1a1f2e] border-gray-800">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-lg bg-red-600/20 flex items-center justify-center">
                            <AlertCircle className="w-5 h-5 text-red-400" />
                          </div>
                          <div>
                            <div className="text-lg font-bold text-white" data-testid="text-containers-without-events">
                              {debugInfo.statistics?.containersWithoutEvents || 0}
                            </div>
                            <div className="text-xs text-gray-400">Without Events</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-[#1a1f2e] border-gray-800">
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-lg bg-orange-600/20 flex items-center justify-center">
                            <BarChart3 className="w-5 h-5 text-orange-400" />
                          </div>
                          <div>
                            <div className="text-lg font-bold text-white" data-testid="text-percentage-without-events">
                              {debugInfo.statistics?.percentageWithoutEvents || 0}%
                            </div>
                            <div className="text-xs text-gray-400">Without Events</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Shipping Line Breakdown */}
                  {debugInfo.shippingLineBreakdown && debugInfo.shippingLineBreakdown.length > 0 && (
                    <Card className="bg-[#1a1f2e] border-gray-800 mb-6">
                      <CardHeader>
                        <CardTitle className="text-white">Containers Without Events by Shipping Line</CardTitle>
                        <CardDescription className="text-gray-400">
                          Breakdown showing which shipping lines have containers missing events
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {debugInfo.shippingLineBreakdown.map((line: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                              <div className="flex items-center space-x-3">
                                <Ship className="w-4 h-4 text-blue-400" />
                                <span className="text-white font-medium" data-testid={`text-shipping-line-${index}`}>
                                  {line.shipping_line_name || 'Unknown'}
                                </span>
                              </div>
                              <Badge className="bg-red-600/20 text-red-400 border-0" data-testid={`badge-count-${index}`}>
                                {line.containers_without_events} containers
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Containers Without Events List */}
                  <Card className="bg-[#1a1f2e] border-gray-800">
                    <CardHeader>
                      <CardTitle className="text-white">Containers Without Events</CardTitle>
                      <CardDescription className="text-gray-400">
                        List of containers that have no tracking events recorded (showing first 100)
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {debugInfo.containersWithoutEvents && debugInfo.containersWithoutEvents.length > 0 ? (
                        <div className="space-y-2 max-h-96 overflow-y-auto">
                          {debugInfo.containersWithoutEvents.map((container: any, index: number) => (
                            <div key={container.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors">
                              <div className="flex-1">
                                <div className="flex items-center space-x-4">
                                  <div className="flex flex-col">
                                    <span className="text-white font-medium" data-testid={`container-number-${index}`}>
                                      {container.container_number || 'N/A'}
                                    </span>
                                    <span className="text-xs text-gray-400" data-testid={`bol-number-${index}`}>
                                      BOL: {container.bol_number || 'N/A'}
                                    </span>
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="text-sm text-gray-300" data-testid={`customer-${index}`}>
                                      {container.customer_name || 'Unknown Customer'}
                                    </span>
                                    <span className="text-xs text-gray-400" data-testid={`shipping-line-${index}`}>
                                      {container.shipping_line_name || 'Unknown Line'}
                                    </span>
                                  </div>
                                  <div className="flex flex-col text-right">
                                    <span className="text-sm text-gray-300" data-testid={`route-${index}`}>
                                      {container.pol_port_name} → {container.pod_port_name}
                                    </span>
                                    <span className="text-xs text-gray-400" data-testid={`eta-${index}`}>
                                      ETA: {container.pod_eta_at ? new Date(container.pod_eta_at).toLocaleDateString() : 'N/A'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="ml-4">
                                <Badge 
                                  className="bg-red-600/20 text-red-400 border-0"
                                  data-testid={`status-${index}`}
                                >
                                  {container.status || 'No Status'}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                          <p className="text-white">All containers have events!</p>
                          <p className="text-sm text-gray-400 mt-2">No containers are missing tracking events</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}