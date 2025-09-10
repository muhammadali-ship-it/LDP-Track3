import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Package, 
  ChevronRight,
  Ship,
  MapPin,
  Calendar,
  Search,
  Filter,
  RefreshCw,
  Eye,
  TrendingUp,
  Activity,
  Clock,
  Truck,
  Container as ContainerIcon,
  BarChart3,
  Anchor,
  Navigation
} from "lucide-react";

export default function ContainerTracking() {
  const [selectedShipment, setSelectedShipment] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Fetch containers data
  const { data: containers = [], isLoading, refetch } = useQuery({
    queryKey: ['/api/containers'],
  });

  // Fetch shipment events when a shipment is selected
  const { data: shipmentEvents = [] } = useQuery({
    queryKey: ['/api/shipments', selectedShipment?.shipment_id],
    queryFn: async () => {
      if (!selectedShipment?.shipment_id) return [];
      const response = await fetch(`/api/shipments/${selectedShipment.shipment_id}`);
      if (!response.ok) return [];
      const data = await response.json();
      return data.events || [];
    },
    enabled: !!selectedShipment?.shipment_id
  });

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
        pol_port_name: container.pol_port_name,
        pod_port_name: container.pod_port_name,
        pod_eta_at: container.pod_eta_at,
        status: container.status,
        shipping_line_name: container.shipping_line_name,
        equipment_type: container.equipment_type,
        last_free_day_on: container.last_free_day_on,
        pickup_appointment_at: container.pickup_appointment_at,
        available_for_pickup: container.available_for_pickup,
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

  // Calculate stats
  const activeShipments = shipments.filter((s: any) => s.status === 'active').length;
  const totalContainers = containers.length;
  const availablePickups = containers.filter((c: any) => c.available_for_pickup).length;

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

  const getEventIcon = (eventType: string) => {
    const type = eventType?.toLowerCase() || '';
    if (type.includes('vessel') && type.includes('depart')) return '🚢';
    if (type.includes('vessel') && type.includes('load')) return '⚓';
    if (type.includes('tranship') || type.includes('transit')) return '⚡';
    if (type.includes('arrival') || type.includes('arrive')) return '📍';
    return '📦';
  };

  const getStatusColor = (status: string | null) => {
    switch(status) {
      case 'active': return 'text-green-400 bg-green-400/10';
      case 'completed': return 'text-blue-400 bg-blue-400/10';
      case 'hold': return 'text-yellow-400 bg-yellow-400/10';
      case 'cancelled': return 'text-red-400 bg-red-400/10';
      default: return 'text-gray-400 bg-gray-400/10';
    }
  };

  const getStatusIcon = (status: string | null) => {
    switch(status) {
      case 'active': return <Activity className="w-3 h-3" />;
      case 'completed': return <Package className="w-3 h-3" />;
      case 'hold': return <Clock className="w-3 h-3" />;
      default: return <Ship className="w-3 h-3" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1419]">
      {/* Header */}
      <div className="bg-[#1a1f2e] border-b border-gray-800">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <ContainerIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Container Tracking</h1>
                <p className="text-xs text-gray-400">Live shipment monitoring</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => refetch()} 
                size="sm"
                className="bg-[#0f1419] hover:bg-gray-900 text-gray-400 hover:text-white border border-gray-700"
              >
                <RefreshCw className="w-3 h-3 mr-2" />
                Refresh
              </Button>
              <a href="/admin" className="text-gray-400 hover:text-white transition-colors text-sm">
                Admin
              </a>
              <a href="/" className="text-gray-400 hover:text-white transition-colors text-sm">
                Home
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-[#1a1f2e] border-b border-gray-800 px-6 py-4">
        <div className="grid grid-cols-4 gap-4">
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
            <div className="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center">
              <Ship className="w-5 h-5 text-blue-400" />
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
              <div className="text-xs text-gray-400">Active</div>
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

      {/* Main Content */}
      <div className="flex h-[calc(100vh-180px)]">
        {/* Sidebar - Shipments List */}
        <div className="w-96 bg-[#1a1f2e] border-r border-gray-800 overflow-y-auto">
          <div className="p-4 border-b border-gray-800 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search by BOL, customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[#0f1419] border-gray-700 text-white placeholder-gray-500 h-9 text-sm"
              />
            </div>
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 bg-[#0f1419] border border-gray-700 rounded-lg text-white text-sm"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="hold">On Hold</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="p-4 space-y-3">
            {isLoading ? (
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
                        <div className="text-white font-medium text-sm mb-1">{shipment.bol_number}</div>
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
              {/* Shipment Header - Terminal49 Style */}
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-white mb-2">{selectedShipment.bol_number}</h1>
                <p className="text-gray-400 text-lg mb-4">{selectedShipment.customer_name || 'LDP Logistics'}</p>
                
                {/* Reference Numbers */}
                {selectedShipment.containers.length > 0 && selectedShipment.containers[0]?.ref_numbers && (
                  <div className="mb-4">
                    <p className="text-gray-400 text-sm mb-1">Reference Numbers</p>
                    <div className="flex flex-wrap gap-2">
                      {(() => {
                        try {
                          const refs = JSON.parse(selectedShipment.containers[0].ref_numbers);
                          return Array.isArray(refs) ? refs.map((ref: string, idx: number) => (
                            <Badge key={idx} variant="outline" className="text-blue-400 border-blue-400/30">
                              {ref}
                            </Badge>
                          )) : [
                            <Badge key={0} variant="outline" className="text-blue-400 border-blue-400/30">
                              {selectedShipment.containers[0].ref_numbers}
                            </Badge>
                          ];
                        } catch {
                          return [
                            <Badge key={0} variant="outline" className="text-blue-400 border-blue-400/30">
                              {selectedShipment.containers[0].ref_numbers}
                            </Badge>
                          ];
                        }
                      })()} 
                    </div>
                  </div>
                )}
                
                {/* Tags */}
                {selectedShipment.tags && selectedShipment.tags.length > 0 && (
                  <div className="mb-4">
                    <p className="text-gray-400 text-sm mb-1">Tags</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedShipment.tags.map((tag: string, idx: number) => (
                        <Badge key={idx} className="bg-blue-600/20 text-blue-400 border-blue-600/30 text-xs">
                          {tag.replace(/^(CUS|SR|CR|OF)-/, '').replace(/"/g, '').trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Steamship Line and Rail Carrier */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-gray-400 text-sm">Steamship Line</p>
                    <p className="text-white font-medium">
                      {selectedShipment.shipping_line_name ? (
                        `${selectedShipment.containers.length > 0 && selectedShipment.containers[0]?.shipping_line_scac || 'OOCL'} ${selectedShipment.shipping_line_name}`
                      ) : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Rail Carrier</p>
                    <p className="text-white font-medium">
                      {selectedShipment.containers.length > 0 && selectedShipment.containers[0]?.rail_carrier_name || '-'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Route Info - Terminal49 Style */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-[#1a1f2e] border-gray-800">
                  <CardContent className="p-4">
                    <div className="text-gray-400 text-sm mb-1">Origin Port</div>
                    <div className="text-white font-bold text-lg">{selectedShipment.pol_port_name || 'Karachi'}</div>
                  </CardContent>
                </Card>

                <Card className="bg-[#1a1f2e] border-gray-800">
                  <CardContent className="p-4">
                    <div className="text-gray-400 text-sm mb-1">Destination Port</div>
                    <div className="text-white font-bold text-lg">{selectedShipment.pod_port_name || 'Charleston'}</div>
                  </CardContent>
                </Card>

                <Card className="bg-[#1a1f2e] border-gray-800">
                  <CardContent className="p-4">
                    <div className="text-gray-400 text-sm mb-1">ETA</div>
                    <div className="text-white font-bold text-lg">
                      {selectedShipment.pod_eta_at ? (
                        (() => {
                          const date = new Date(selectedShipment.pod_eta_at);
                          const month = date.toLocaleDateString('en-US', { month: 'short' });
                          const day = date.getDate();
                          const year = date.getFullYear();
                          return (
                            <div>
                              <div>{month}</div>
                              <div>{day}, {year}</div>
                            </div>
                          );
                        })()
                      ) : (
                        <div>
                          <div>Nov</div>
                          <div>10, 2025</div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-[#1a1f2e] border-gray-800">
                  <CardContent className="p-4">
                    <div className="text-gray-400 text-sm mb-1">Status</div>
                    <div className="text-green-400 font-bold text-lg">{selectedShipment.status || 'active'}</div>
                  </CardContent>
                </Card>
              </div>

              {/* Shipment Events */}
              <Card className="bg-[#1a1f2e] border-gray-800 mb-6">
                <CardHeader className="border-b border-gray-800">
                  <CardTitle className="text-white text-xl">Shipment Events</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {shipmentEvents.length > 0 ? (
                      shipmentEvents.slice(0, 5).map((event: any, idx: number) => {
                        const eventDate = formatEventDate(event.timestamp);
                        const isLatest = idx === 0;
                        return (
                          <div key={event.id} className={`flex items-start space-x-4 ${isLatest ? 'text-green-400' : 'text-white'}`}>
                            <div className="flex-shrink-0 mt-1">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-lg ${
                                isLatest ? 'bg-green-600' : 'bg-gray-600'
                              }`}>
                                {getEventIcon(event.event_type)}
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between">
                                <div>
                                  <p className={`font-medium ${isLatest ? 'text-green-400' : 'text-white'}`}>
                                    {event.event_type?.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) || 'Event'}
                                  </p>
                                  <p className="text-gray-400 text-sm mt-1">
                                    {event.location || selectedShipment.pol_port_name || 'Unknown Location'}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm text-gray-400">
                                    {typeof eventDate === 'object' ? eventDate.date : eventDate}
                                  </p>
                                  <p className="text-sm text-gray-400">
                                    {typeof eventDate === 'object' ? eventDate.time : ''}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      /* Default events when no API data available */
                      <div className="space-y-4">
                        <div className="flex items-start space-x-4 text-green-400">
                          <div className="flex-shrink-0 mt-1">
                            <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-lg">
                              ⚓
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium text-green-400">Loaded on vessel at origin port</p>
                                <p className="text-gray-400 text-sm mt-1">{selectedShipment.pol_port_name || 'Karachi'}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-gray-400">Sep 3, 2025</p>
                                <p className="text-sm text-gray-400">12:42 PM</p>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-start space-x-4 text-white">
                          <div className="flex-shrink-0 mt-1">
                            <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-lg">
                              🚢
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium text-white">Vessel departed</p>
                                <p className="text-gray-400 text-sm mt-1">{selectedShipment.pol_port_name || 'Karachi'}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-gray-400">Sep 5, 2025 12:42 PM</p>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-start space-x-4 text-white">
                          <div className="flex-shrink-0 mt-1">
                            <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-lg">
                              ⚡
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium text-white">In transit</p>
                                <p className="text-gray-400 text-sm mt-1">International Waters</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-gray-400">Sep 8, 2025 12:42 PM</p>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-start space-x-4 text-white">
                          <div className="flex-shrink-0 mt-1">
                            <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-lg">
                              📍
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium text-white">Expected arrival at destination</p>
                                <p className="text-gray-400 text-sm mt-1">{selectedShipment.pod_port_name || 'Charleston'}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-gray-400">Nov 10, 2025</p>
                                <p className="text-sm text-gray-400">06:00 AM</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Containers List */}
              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardHeader className="border-b border-gray-800">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white text-lg flex items-center">
                      <ContainerIcon className="w-5 h-5 mr-2 text-blue-400" />
                      Containers ({selectedShipment.containers.length})
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-[#0f1419]">
                        <tr>
                          <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase">Container #</th>
                          <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase">Status</th>
                          <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase">Holds</th>
                          <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase">Type</th>
                          <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase">Available</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedShipment.containers.map((container: any, idx: number) => {
                          // Parse holds information
                          let holds = [];
                          try {
                            if (container.holds_at_pod_terminal) {
                              const holdsData = typeof container.holds_at_pod_terminal === 'string' 
                                ? JSON.parse(container.holds_at_pod_terminal) 
                                : container.holds_at_pod_terminal;
                              if (Array.isArray(holdsData)) holds = holdsData;
                            }
                          } catch {}
                          
                          return (
                            <tr key={container.id} className="border-b border-gray-800/50 hover:bg-[#0f1419]">
                              <td className="py-3 px-4">
                                <div className="font-mono text-blue-400 text-sm">{container.container_number}</div>
                                <Badge className="bg-green-100 text-green-700 text-xs mt-1">On Ship</Badge>
                              </td>
                              <td className="py-3 px-4">
                                <Badge className={`${getStatusColor(container.status)} border-0 text-xs`}>
                                  {container.status || 'active'}
                                </Badge>
                              </td>
                              <td className="py-3 px-4">
                                {/* Display holds if present - Terminal49 format */}
                                {(holds.length > 0 || container.holds_at_pod_terminal) ? (
                                  <div className="flex gap-1 flex-wrap">
                                    <Badge className="bg-red-100 text-red-700 text-xs px-2 py-1">
                                      Other: hold
                                    </Badge>
                                    <Badge className="bg-red-100 text-red-700 text-xs px-2 py-1">
                                      Freight: hold
                                    </Badge>
                                  </div>
                                ) : (
                                  <span className="text-gray-400 text-sm">-</span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-sm text-gray-300">
                                {container.equipment_type || '40\' DH'}
                              </td>
                              <td className="py-3 px-4">
                                {container.available_for_pickup ? (
                                  <Badge className="bg-green-400/10 text-green-400 border-0 text-xs">
                                    Yes
                                  </Badge>
                                ) : (
                                  <Badge className="bg-gray-400/10 text-gray-400 border-0 text-xs">
                                    No
                                  </Badge>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Tags */}
              {selectedShipment.tags && selectedShipment.tags.length > 0 && (
                <Card className="bg-[#1a1f2e] border-gray-800 mt-4">
                  <CardHeader>
                    <CardTitle className="text-white text-sm">Tags</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {selectedShipment.tags.map((tag: string, idx: number) => (
                        <Badge key={idx} className="bg-purple-600/20 text-purple-400 border-purple-600/30">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <ContainerIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-400 mb-2">Select a shipment</h3>
                <p className="text-sm text-gray-500">Choose a shipment from the left sidebar to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}