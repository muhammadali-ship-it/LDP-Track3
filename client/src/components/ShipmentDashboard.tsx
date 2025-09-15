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
  Navigation,
  Download
} from "lucide-react";
import ShipmentMap from "@/components/ShipmentMap";
import AllEvents from "@/components/AllEvents";

interface ShipmentDashboardProps {
  tagFilter?: string[];
  apiPath?: string;
}

export default function ShipmentDashboard({ tagFilter, apiPath = '/api/containers' }: ShipmentDashboardProps) {
  const [selectedShipment, setSelectedShipment] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Build query key with tag filter parameters
  const queryKey = tagFilter && tagFilter.length > 0 
    ? [apiPath, { tags: tagFilter }]
    : [apiPath];

  // Fetch containers data using default fetcher
  const { data: containers = [], isLoading, refetch } = useQuery({
    queryKey,
  });

  // Group containers by Shipment number for nested view
  const groupedContainers = (containers as any[]).reduce((acc: any, container: any) => {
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
        pod_eta_at: container.pod_eta_at || null,
        status: container.status,
        shipping_line_name: container.shipping_line_name,
        equipment_type: container.equipment_type,
        last_free_day_on: container.last_free_day_on,
        pickup_appointment_at: container.pickup_appointment_at,
        available_for_pickup: container.available_for_pickup,
        reference_numbers: container.reference_numbers || [], // Use reference numbers from container API
        containers: []
      };
    }
    acc[bol].containers.push(container);
    return acc;
  }, {});

  const shipments = Object.values(groupedContainers);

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

  // Calculate stats with accurate status detection
  const statusCounts = shipments.reduce((acc: Record<string, number>, shipment: any) => {
    const status = getShipmentStatus(shipment);
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const activeShipments = statusCounts.in_transit || 0;
  const deliveredShipments = statusCounts.delivered || 0;
  const overdueShipments = statusCounts.overdue || 0;
  const totalContainers = (containers as any[]).length;
  const availablePickups = (containers as any[]).filter((c: any) => c.available_for_pickup).length;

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

  // Steamship line formatter - formats carrier name with SCAC code
  const formatSteamshipLine = (shippingLineName: string | null, scacCode: string | null) => {
    // Carrier name to proper display name mapping
    const carrierDisplayNames: { [key: string]: string } = {
      'COSCO': 'Cosco Line',
      'OOCL': 'OOCL',
      'Evergreen': 'Evergreen Line',
      'Maersk': 'Maersk Line',
      'MSC': 'MSC',
      'CMA CGM': 'CMA CGM',
      'ONE': 'Ocean Network Express',
      'Yang Ming': 'Yang Ming Line',
      'Hapag-Lloyd': 'Hapag-Lloyd',
      'HMM': 'HMM',
      'ZIM': 'Zim Line',
      'PIL': 'PIL',
      'Wan Hai': 'Wan Hai Lines',
      'IRISL': 'IRISL'
    };

    // If we have a shipping line name, check if it needs formatting
    if (shippingLineName) {
      // Clean the shipping line name
      const cleanName = shippingLineName.trim();
      
      // Find the proper display name
      let displayName = cleanName;
      for (const [key, value] of Object.entries(carrierDisplayNames)) {
        if (cleanName.toUpperCase().includes(key.toUpperCase())) {
          displayName = value;
          break;
        }
      }
      
      // If we have a SCAC code, append it
      if (scacCode && scacCode.trim()) {
        return `${displayName} ${scacCode.toUpperCase()}`;
      }
      return displayName;
    }
    
    // If we only have SCAC code
    if (scacCode) {
      // Map SCAC to carrier name
      const scacToCarrier: { [key: string]: string } = {
        'COSU': 'Cosco Line',
        'OOIL': 'OOCL',
        'OOLU': 'OOCL',
        'EGLV': 'Evergreen Line',
        'MAEU': 'Maersk Line',
        'MSCU': 'MSC',
        'CMDU': 'CMA CGM',
        'ONEY': 'Ocean Network Express',
        'YMLU': 'Yang Ming Line',
        'HLCU': 'Hapag-Lloyd',
        'HDMU': 'HMM',
        'ZIMU': 'Zim Line',
        'PILU': 'PIL',
        'WHLU': 'Wan Hai Lines',
        'IRSL': 'IRISL'
      };
      
      const scacUpper = scacCode.toUpperCase();
      const carrierName = scacToCarrier[scacUpper] || scacCode;
      return `${carrierName} ${scacUpper}`;
    }
    
    return '-';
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

  const [isExporting, setIsExporting] = useState(false);

  const handleExportCSV = async () => {
    try {
      setIsExporting(true);
      
      const response = await fetch('/api/export/containers');
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to export data: ${response.status} - ${errorText}`);
      }
      
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      const timestamp = new Date().toISOString().split('T')[0];
      a.download = `container_export_${timestamp}.csv`;
      
      // Add to DOM and click
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }, 100);
      
      alert('CSV export completed! Check your downloads folder.');
      
    } catch (error) {
      console.error('Error exporting CSV:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert(`Error exporting CSV: ${errorMessage}`);
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="flex gap-6">
      {/* Left Sidebar - Shipment List */}
      <div className="w-96 space-y-4">
        {/* Search and Filter Bar */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search by BOL, customer, or destination..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[#1a1f2e] border-gray-700 text-white"
              data-testid="input-search"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="flex-1 px-3 py-2 bg-[#1a1f2e] border border-gray-700 rounded-md text-sm text-white"
              data-testid="select-status-filter"
            >
              <option value="all">All Status</option>
              <option value="in_transit">In Transit</option>
              <option value="available_pickup">Available for Pickup</option>
              <option value="delivered">Delivered</option>
              <option value="overdue">Overdue</option>
            </select>
            
            <Button
              onClick={() => refetch()}
              variant="outline"
              size="icon"
              className="border-gray-700 hover:bg-gray-700"
              data-testid="button-refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Shipment Cards List */}
        <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-240px)]">
          {filteredShipments.map((shipment: any) => {
            const isSelected = selectedShipment?.bol_number === shipment.bol_number;
            const shipmentStatus = getShipmentStatus(shipment);
            
            return (
              <Card
                key={shipment.bol_number}
                className={`bg-[#1a1f2e] border cursor-pointer transition-all ${
                  isSelected ? 'border-orange-500 shadow-lg' : 'border-gray-800 hover:border-gray-700'
                }`}
                onClick={() => setSelectedShipment(shipment)}
                data-testid={`card-shipment-${shipment.bol_number}`}
              >
                <CardContent className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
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
                  
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-1 text-gray-400">
                      <Ship className="w-3 h-3" />
                      <span className="truncate">{formatSteamshipLine(shipment.shipping_line_name, null)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-400">
                      <MapPin className="w-3 h-3" />
                      <span className="truncate">{shipment.destination_name || shipment.pod_port_name || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-400">
                      <Calendar className="w-3 h-3" />
                      <span>ETA: {formatDate(shipment.pod_eta_at)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-400">
                      <Package className="w-3 h-3" />
                      <span>{shipment.containers.length} containers</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center pt-2 border-t border-gray-800">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="h-7 text-xs text-blue-400 hover:text-blue-300 hover:bg-blue-400/10"
                      data-testid={`button-view-${shipment.bol_number}`}
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      View
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Right Content - Shipment Details or Stats */}
      <div className="flex-1">
        {selectedShipment ? (
          <div className="space-y-6">
            {/* Shipment Overview */}
            <Card className="bg-[#1a1f2e] border-gray-800">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-white">{selectedShipment.bol_number}</CardTitle>
                    <CardDescription className="text-gray-400">
                      {selectedShipment.customer_name || 'Unknown Customer'}
                    </CardDescription>
                  </div>
                  <Badge className={`${getStatusColor(selectedShipment.status)} border-0`}>
                    {getStatusIcon(selectedShipment.status)}
                    {selectedShipment.status || 'pending'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {(() => {
                  // Collect all reference numbers from shipment and containers
                  let allRefs: string[] = [];
                  
                  // Get shipment-level reference numbers
                  if (selectedShipment.reference_numbers && Array.isArray(selectedShipment.reference_numbers)) {
                    allRefs = [...allRefs, ...selectedShipment.reference_numbers];
                  }
                  
                  // Get container-level reference numbers
                  selectedShipment.containers.forEach((container: any) => {
                    if (container.ref_numbers) {
                      try {
                        const containerRefs = JSON.parse(container.ref_numbers);
                        if (Array.isArray(containerRefs)) {
                          allRefs = [...allRefs, ...containerRefs];
                        } else if (container.ref_numbers !== '[]') {
                          allRefs.push(container.ref_numbers);
                        }
                      } catch {
                        // Not JSON, treat as single value
                        if (container.ref_numbers !== '[]') {
                          allRefs.push(container.ref_numbers);
                        }
                      }
                    }
                  });
                  
                  // Filter and remove duplicates
                  allRefs = Array.from(new Set(allRefs.filter(ref => ref && ref !== '[]')));
                  
                  if (allRefs.length > 0) {
                    return (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-400">Reference Numbers:</span>
                        <div className="flex flex-wrap gap-2">
                          {allRefs.map((ref, idx) => (
                            <Badge key={idx} variant="outline" className="border-blue-500/50 text-blue-400">
                              {ref}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  return null;
                })()}
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-400">Origin:</span>
                    <span className="text-white ml-2">{selectedShipment.pol_port_name || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Destination:</span>
                    <span className="text-white ml-2">{selectedShipment.pod_port_name || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">ETA:</span>
                    <span className="text-white ml-2">{formatDate(selectedShipment.pod_eta_at)}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Carrier:</span>
                    <span className="text-white ml-2">{formatSteamshipLine(selectedShipment.shipping_line_name, null)}</span>
                  </div>
                </div>
                
                {/* Map */}
                {selectedShipment.containers[0] && (
                  <div className="h-64 bg-gray-800 rounded-lg overflow-hidden">
                    <ShipmentMap shipment={selectedShipment.containers[0]} />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Container Details */}
            <Card className="bg-[#1a1f2e] border-gray-800">
              <CardHeader>
                <CardTitle className="text-white text-lg">Container Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {selectedShipment.containers.map((container: any, idx: number) => (
                    <div key={idx} className="bg-gray-800/50 rounded-lg p-4 space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="font-medium text-white">{container.container_number}</div>
                        <Badge className="bg-blue-500/10 text-blue-400 border-0">
                          {formatEquipmentType(container.equipment_type)}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
                        {container.last_free_day_on && (
                          <div>LFD: {formatDate(container.last_free_day_on)}</div>
                        )}
                        {container.pickup_appointment_at && (
                          <div>Pickup: {formatDate(container.pickup_appointment_at)}</div>
                        )}
                        {container.available_for_pickup && (
                          <Badge className="bg-green-500/10 text-green-400 border-0 text-xs">
                            Available for Pickup
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Events Timeline - Only visible if we have shipment_id */}
            {selectedShipment.shipment_id && (
              <AllEvents shipmentId={selectedShipment.shipment_id} />
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-4 w-full max-w-3xl">
              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Total Containers</p>
                      <p className="text-2xl font-bold text-white">{totalContainers}</p>
                    </div>
                    <ContainerIcon className="w-8 h-8 text-purple-400" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Total Shipments</p>
                      <p className="text-2xl font-bold text-white">{shipments.length}</p>
                    </div>
                    <Ship className="w-8 h-8 text-blue-400" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">In Transit</p>
                      <p className="text-2xl font-bold text-white">{activeShipments}</p>
                    </div>
                    <Activity className="w-8 h-8 text-green-400" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Delivered</p>
                      <p className="text-2xl font-bold text-white">{deliveredShipments}</p>
                    </div>
                    <Package className="w-8 h-8 text-blue-400" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Overdue</p>
                      <p className="text-2xl font-bold text-white">{overdueShipments}</p>
                    </div>
                    <Clock className="w-8 h-8 text-red-400" />
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Available for Pickup</p>
                      <p className="text-2xl font-bold text-white">{availablePickups}</p>
                    </div>
                    <Truck className="w-8 h-8 text-purple-400" />
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Empty State */}
            <div className="text-center space-y-2">
              <ContainerIcon className="w-16 h-16 text-gray-600 mx-auto" />
              <h3 className="text-lg font-medium text-gray-300">Select a shipment</h3>
              <p className="text-sm text-gray-500">Choose a shipment from the left sidebar to view details</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}