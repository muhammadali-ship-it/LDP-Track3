import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Package, 
  ChevronDown, 
  ChevronRight,
  Ship,
  MapPin,
  Calendar,
  Search,
  Filter,
  RefreshCw,
  Grid,
  Table2,
  Truck,
  Container
} from "lucide-react";

export default function ContainerTracking() {
  const [expandedShipments, setExpandedShipments] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [filterStatus, setFilterStatus] = useState("all");

  // Fetch containers data
  const { data: containers = [], isLoading, refetch } = useQuery({
    queryKey: ['/api/containers'],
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
      // Parse tags safely
      let parsedTags = [];
      if (container.tags) {
        try {
          const tags = JSON.parse(container.tags);
          parsedTags = Array.isArray(tags) ? tags : [];
        } catch {
          // If not valid JSON, treat as comma-separated string
          parsedTags = container.tags.split(',').map((t: string) => t.trim());
        }
      }
      
      acc[bol] = {
        bol_number: bol,
        shipment_id: container.shipment_id,
        customer_name: container.customer_name,
        tags: parsedTags,
        destination_name: container.destination_name,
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
    
    const matchesStatus = filterStatus === "all" || shipment.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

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
      case 'active': return 'bg-green-900/30 text-green-400 border-green-700';
      case 'completed': return 'bg-blue-900/30 text-blue-400 border-blue-700';
      case 'hold': return 'bg-yellow-900/30 text-yellow-400 border-yellow-700';
      case 'cancelled': return 'bg-red-900/30 text-red-400 border-red-700';
      default: return 'bg-gray-900/30 text-gray-400 border-gray-700';
    }
  };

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
                Container Tracking
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <a href="/admin" className="text-gray-400 hover:text-orange-400 transition-colors">
                Admin
              </a>
              <a href="/" className="text-gray-400 hover:text-orange-400 transition-colors">
                Home
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Controls */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search by BOL, customer, or destination..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-gray-900/50 border-gray-800 text-white placeholder-gray-500"
                />
              </div>
            </div>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 bg-gray-900/50 border border-gray-800 rounded-lg text-white"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="hold">On Hold</option>
              <option value="cancelled">Cancelled</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("grid")}
                className={viewMode === "grid" ? 
                  "bg-gradient-to-r from-orange-600 to-red-600" : 
                  "border-gray-700 text-gray-400 hover:bg-gray-800"
                }
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "table" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("table")}
                className={viewMode === "table" ? 
                  "bg-gradient-to-r from-orange-600 to-red-600" : 
                  "border-gray-700 text-gray-400 hover:bg-gray-800"
                }
              >
                <Table2 className="w-4 h-4" />
              </Button>
            </div>

            {/* Refresh Button */}
            <Button
              onClick={() => refetch()}
              className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Shipments List */}
        <div className="space-y-4">
          {isLoading ? (
            <Card className="bg-gray-900/50 border-white/10">
              <CardContent className="p-8">
                <div className="text-center text-gray-400">Loading shipments...</div>
              </CardContent>
            </Card>
          ) : filteredShipments.length === 0 ? (
            <Card className="bg-gray-900/50 border-white/10">
              <CardContent className="p-8">
                <div className="text-center text-gray-400">No shipments found</div>
              </CardContent>
            </Card>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredShipments.map((shipment: any) => (
                <Card key={shipment.bol_number} className="bg-gray-900/50 border-white/10 hover:border-orange-700/50 transition-colors">
                  <CardHeader 
                    className="cursor-pointer"
                    onClick={() => toggleShipmentExpand(shipment.bol_number)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <div className="text-gray-400 mt-1">
                          {expandedShipments.has(shipment.bol_number) ? 
                            <ChevronDown className="w-5 h-5" /> : 
                            <ChevronRight className="w-5 h-5" />
                          }
                        </div>
                        <div className="space-y-1">
                          <CardTitle className="text-orange-400">
                            {shipment.bol_number}
                          </CardTitle>
                          <CardDescription className="text-gray-400">
                            {shipment.customer_name || 'Unknown Customer'}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge className={getStatusColor(shipment.status)}>
                        {shipment.status || 'Unknown'}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-gray-500">Shipping Line</div>
                        <div className="text-white flex items-center">
                          <Ship className="w-3 h-3 mr-1 text-orange-400" />
                          {shipment.shipping_line_name || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-500">Destination</div>
                        <div className="text-white flex items-center">
                          <MapPin className="w-3 h-3 mr-1 text-red-400" />
                          {shipment.destination_name || 'N/A'}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-500">POD ETA</div>
                        <div className="text-white flex items-center">
                          <Calendar className="w-3 h-3 mr-1 text-blue-400" />
                          {formatDate(shipment.pod_eta_at)}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-500">Containers</div>
                        <div className="text-white flex items-center">
                          <Package className="w-3 h-3 mr-1 text-green-400" />
                          {shipment.containers.length}
                        </div>
                      </div>
                    </div>

                    {/* Expanded Container Details */}
                    {expandedShipments.has(shipment.bol_number) && (
                      <div className="border-t border-gray-800 pt-3 space-y-2">
                        <div className="text-sm font-semibold text-orange-400">Containers:</div>
                        {shipment.containers.map((container: any) => (
                          <div key={container.id} className="bg-gray-900/30 rounded-lg p-3 text-sm">
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-gray-500">Number: </span>
                                <span className="text-orange-300 font-mono">{container.container_number}</span>
                              </div>
                              <div>
                                <span className="text-gray-500">Type: </span>
                                <span className="text-gray-300">{container.equipment_type || 'N/A'}</span>
                              </div>
                              {container.pickup_appointment_at && (
                                <div className="col-span-2">
                                  <span className="text-gray-500">Pickup: </span>
                                  <span className="text-blue-400">{formatDate(container.pickup_appointment_at)}</span>
                                </div>
                              )}
                              {container.last_free_day_on && (
                                <div className="col-span-2">
                                  <span className="text-gray-500">Last Free Day: </span>
                                  <span className="text-yellow-400">{formatDate(container.last_free_day_on)}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            /* Table View */
            <Card className="bg-gray-900/50 border-white/10">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-900/50 border-b border-gray-800">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                          BOL Number
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                          Customer
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                          Destination
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                          POD ETA
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                          Containers
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {filteredShipments.map((shipment: any) => (
                        <tr key={shipment.bol_number} className="hover:bg-gray-900/30 transition-colors">
                          <td className="px-4 py-3 text-sm text-orange-400 font-medium">
                            {shipment.bol_number}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-300">
                            {shipment.customer_name || 'Unknown'}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-300">
                            {shipment.destination_name || 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-300">
                            {formatDate(shipment.pod_eta_at)}
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={getStatusColor(shipment.status)}>
                              {shipment.status || 'Unknown'}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-300">
                            {shipment.containers.length}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}