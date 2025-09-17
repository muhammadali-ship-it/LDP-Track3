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

export default function ContainerTracking() {
  const [selectedShipment, setSelectedShipment] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Fetch containers data (authentication is handled by ProtectedRoute wrapper)
  const { data: containers = [], isLoading, refetch } = useQuery({
    queryKey: ['/api/containers'],
  });

  // No need to fetch separate shipments data - containers already have reference_numbers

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
      
      // Parse reference numbers from first container
      let referenceNumbers = [];
      if (container.ref_numbers) {
        console.log(`[DEBUG] Container ${bol} ref_numbers:`, container.ref_numbers);
        try {
          const refs = JSON.parse(container.ref_numbers);
          referenceNumbers = Array.isArray(refs) ? refs : [];
          console.log(`[DEBUG] Parsed refs for ${bol}:`, referenceNumbers);
        } catch {
          // If not valid JSON, treat as single reference if not empty array string
          if (container.ref_numbers !== '[]' && container.ref_numbers.trim()) {
            referenceNumbers = [container.ref_numbers];
            console.log(`[DEBUG] Used fallback ref for ${bol}:`, referenceNumbers);
          }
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
        reference_numbers: referenceNumbers,
        containers: []
      };
    } else {
      // Add reference numbers from additional containers to existing shipment
      if (container.ref_numbers) {
        try {
          const refs = JSON.parse(container.ref_numbers);
          if (Array.isArray(refs) && refs.length > 0) {
            // Merge with existing reference numbers and remove duplicates
            const existingRefs = acc[bol].reference_numbers || [];
            acc[bol].reference_numbers = Array.from(new Set([...existingRefs, ...refs]));
          }
        } catch {
          // If not valid JSON, treat as single reference if not empty array string
          if (container.ref_numbers !== '[]' && container.ref_numbers.trim()) {
            const existingRefs = acc[bol].reference_numbers || [];
            acc[bol].reference_numbers = Array.from(new Set([...existingRefs, container.ref_numbers]));
          }
        }
      }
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
                onClick={handleExportCSV} 
                disabled={isExporting}
                size="sm"
                className="bg-[#0f1419] hover:bg-gray-900 text-gray-400 hover:text-white border border-gray-700 disabled:opacity-50"
              >
                {isExporting ? (
                  <>
                    <RefreshCw className="w-3 h-3 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="w-3 h-3 mr-2" />
                    Export CSV
                  </>
                )}
              </Button>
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

      {/* Main Content */}
      <div className="flex h-[calc(100vh-180px)]">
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
              {/* Terminal49 Style Shipment Header */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-white">Shipment Details</h2>
                  <Badge className={`${getStatusColor(selectedShipment.status)} border-0`}>
                    {selectedShipment.status || 'pending'}
                  </Badge>
                </div>
                <div className="text-gray-400 text-sm mb-2">
                  <span>Shipment: {selectedShipment.bol_number}</span>
                  {(() => {
                    // Get reference numbers for display after shipment number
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
                          if (container.ref_numbers && container.ref_numbers !== '[]') {
                            allRefs.push(container.ref_numbers);
                          }
                        }
                      }
                    });
                    
                    // Remove duplicates and filter out empty values
                    const uniqueRefs = Array.from(new Set(allRefs)).filter(ref => ref && ref.trim() && ref !== '[]');
                    
                    return uniqueRefs.length > 0 ? (
                      <span className="ml-2 text-blue-400">
                        - Ref: {uniqueRefs.join(', ')}
                      </span>
                    ) : null;
                  })()}
                </div>
                <p className="text-gray-400 text-sm">{selectedShipment.customer_name}</p>
                
                {/* Reference Numbers */}
                {(() => {
                  // Combine reference numbers from shipment and containers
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
                        if (container.ref_numbers && container.ref_numbers !== '[]') {
                          allRefs.push(container.ref_numbers);
                        }
                      }
                    }
                  });
                  
                  // Remove duplicates and filter out empty values
                  const uniqueRefs = Array.from(new Set(allRefs)).filter(ref => ref && ref.trim() && ref !== '[]');
                  
                  return uniqueRefs.length > 0 ? (
                    <div className="mt-4">
                      <p className="text-gray-400 text-xs mb-2">Reference Numbers</p>
                      <div className="flex flex-wrap gap-1">
                        {uniqueRefs.map((ref: string, idx: number) => (
                          <Badge key={idx} variant="outline" className="text-blue-400 border-blue-400/30 text-xs" data-testid={`badge-ref-${idx}`}>
                            {ref}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ) : null;
                })()}
                
                {/* Tags */}
                {selectedShipment.tags && selectedShipment.tags.length > 0 && (
                  <div className="mt-3">
                    <p className="text-gray-400 text-xs mb-2">Tags</p>
                    <div className="flex flex-wrap gap-1">
                      {selectedShipment.tags.map((tag: string, idx: number) => (
                        <Badge key={idx} className="bg-blue-600/20 text-blue-400 border-blue-600/30 text-xs">
                          {tag.replace(/^(CUS|SR|CR|OF)-/, '').replace(/"/g, '').trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Steamship Line and Rail Carrier */}
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Steamship Line</p>
                    <p className="text-white text-sm font-medium">
                      {formatSteamshipLine(
                        selectedShipment.shipping_line_name, 
                        selectedShipment.containers.length > 0 ? selectedShipment.containers[0]?.shipping_line_scac : null
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Rail Carrier</p>
                    <p className="text-white text-sm font-medium">
                      {selectedShipment.containers.length > 0 && selectedShipment.containers[0]?.rail_carrier_name || '-'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Route Info */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-[#1a1f2e] border-gray-800">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400 text-xs uppercase">Origin</span>
                      <Ship className="w-4 h-4 text-blue-400" />
                    </div>
                    <div className="text-white font-semibold text-sm">{selectedShipment.pol_port_name || 'N/A'}</div>
                  </CardContent>
                </Card>

                <Card className="bg-[#1a1f2e] border-gray-800">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400 text-xs uppercase">Destination</span>
                      <MapPin className="w-4 h-4 text-green-400" />
                    </div>
                    <div className="text-white font-semibold text-sm">{selectedShipment.pod_port_name || 'N/A'}</div>
                  </CardContent>
                </Card>

                <Card className="bg-[#1a1f2e] border-gray-800">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400 text-xs uppercase">ETA</span>
                      <Calendar className="w-4 h-4 text-orange-400" />
                    </div>
                    <div className="text-white font-semibold text-sm">
                      {formatDate(
                        selectedShipment.pod_eta_at || 
                        (selectedShipment.containers[0]?.pod_eta_at) ||
                        (selectedShipment.containers[0]?.destination_eta_at) ||
                        null
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-[#1a1f2e] border-gray-800">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400 text-xs uppercase">Carrier</span>
                      <Truck className="w-4 h-4 text-purple-400" />
                    </div>
                    <div className="text-white font-semibold text-sm truncate">{selectedShipment.shipping_line_name || 'N/A'}</div>
                  </CardContent>
                </Card>
              </div>

              {/* Shipment Route Map */}
              <Card className="bg-[#1a1f2e] border-gray-800 mb-6">
                <CardContent className="p-0">
                  <div className="relative">
                    <div className="h-64 bg-gray-800 rounded-lg overflow-hidden">
                      <ShipmentMap shipment={selectedShipment.containers[0] || selectedShipment} />
                    </div>
                    {/* Map Legend */}
                    <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                      <div className="flex space-x-3">
                        <div className="bg-black/50 backdrop-blur-sm rounded px-2 py-1 flex items-center space-x-1">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          <span className="text-xs text-gray-300">{selectedShipment.pol_port_name || 'Origin'}</span>
                        </div>
                        <div className="bg-black/50 backdrop-blur-sm rounded px-2 py-1 flex items-center space-x-1">
                          <div className="w-2 h-2 rounded-full bg-red-500"></div>
                          <span className="text-xs text-gray-300">{selectedShipment.pod_port_name || 'Destination'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* All Events Timeline - Terminal49 Style */}
              <Card className="bg-white border-gray-200 mb-6 shadow-sm">
                <CardContent className="p-0">
                  <AllEvents 
                    shipmentId={selectedShipment.shipment_id} 
                    containerNumber={selectedShipment.containers[0]?.container_number}
                  />
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="bg-[#1a1f2e] border-gray-800 mb-6">
                <CardHeader className="border-b border-gray-800">
                  <CardTitle className="text-white text-lg flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-blue-400" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-green-400"></div>
                      <span className="text-gray-400">Container loaded at {selectedShipment.pol_port_name || 'Origin Port'}</span>
                      <span className="text-gray-500 text-xs ml-auto">2 days ago</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                      <span className="text-gray-400">Vessel departed from port</span>
                      <span className="text-gray-500 text-xs ml-auto">1 day ago</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-orange-400"></div>
                      <span className="text-gray-400">In transit to {selectedShipment.pod_port_name || 'Destination Port'}</span>
                      <span className="text-gray-500 text-xs ml-auto">Current</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Containers List */}
              <Card className="bg-[#1a1f2e] border-gray-800">
                <CardHeader className="border-b border-gray-800">
                    <CardTitle className="text-white text-lg flex items-center">
                      <ContainerIcon className="w-5 h-5 mr-2 text-blue-400" />
                      Containers ({selectedShipment.containers.length})
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 gap-4">
                    {selectedShipment.containers.map((container: any, idx: number) => {
                      // Parse holds data
                      let holds: any[] = [];
                      try {
                        if (container.holds_at_pod_terminal) {
                          holds = typeof container.holds_at_pod_terminal === 'string' 
                            ? JSON.parse(container.holds_at_pod_terminal) 
                            : container.holds_at_pod_terminal;
                        }
                      } catch (e) {
                        holds = [];
                      }

                      return (
                        <Card key={container.id} className="bg-[#0f1419] border-gray-700 hover:border-gray-600 transition-colors">
                          <CardContent className="p-4">
                            <div className="space-y-3">
                              {/* Container Header with Number and Size/Type */}
                              <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-3">
                                  <ContainerIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                                  <div>
                                    <h4 className="font-mono text-blue-400 text-lg font-medium">
                                      {container.container_number}
                                    </h4>
                                    <div className="flex items-center space-x-2 mt-1">
                                      {/* Size/Type Badge */}
                                      <Badge variant="outline" className="text-xs text-gray-300 border-gray-600">
                                        {formatEquipmentType(container.equipment_type) || container.container_size || '40\' HC'}
                                      </Badge>
                                      {/* FMS FIRMS code */}
                                      <span className="text-xs text-gray-500">FMS FIRMS: Y357</span>
                                    </div>
                                  </div>
                                </div>
                                
                                {/* Status Badge (Blue Pill) */}
                                <Badge className="bg-blue-500/20 text-blue-400 border-0">
                                  {container.vessel_status || container.status || 'In Transit'}
                                </Badge>
                              </div>

                              {/* Hold Badges (Red Pills) - Only show if holds exist */}
                              {holds.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {holds.map((hold: any, holdIdx: number) => {
                                    let holdDisplay = '';
                                    if (hold.name === 'freight') {
                                      holdDisplay = 'Freight: hold';
                                    } else if (hold.name === 'customs') {
                                      holdDisplay = 'Customs: hold';
                                    } else if (hold.name === 'other' && hold.description) {
                                      holdDisplay = `Other: ${hold.description}`;
                                    } else if (hold.name) {
                                      holdDisplay = `${hold.name}: hold`;
                                    }
                                    
                                    if (holdDisplay) {
                                      return (
                                        <Badge key={holdIdx} className="bg-red-500/20 text-red-400 border-0">
                                          {holdDisplay}
                                        </Badge>
                                      );
                                    }
                                    return null;
                                  })}
                                </div>
                              )}

                              {/* Container Details Row */}
                              <div className="flex items-center justify-between pt-2 border-t border-gray-800">
                                <div className="flex items-center space-x-4">
                                  {/* Last Free Day */}
                                  {container.last_free_day_on && (
                                    <div className="flex items-center space-x-1">
                                      <Calendar className="w-3 h-3 text-orange-400" />
                                      <span className="text-xs text-orange-400">
                                        LFD: {new Date(container.last_free_day_on).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                      </span>
                                    </div>
                                  )}
                                  
                                  {/* Availability Status */}
                                  {container.available_for_pickup ? (
                                    <Badge className="bg-green-400/10 text-green-400 border-0 text-xs">
                                      <Truck className="w-3 h-3 mr-1" />
                                      Available for Pickup
                                    </Badge>
                                  ) : (
                                    <Badge className="bg-gray-400/10 text-gray-400 border-0 text-xs">
                                      Not Available
                                    </Badge>
                                  )}
                                </div>

                                {/* Action Indicators */}
                                <div className="flex items-center space-x-3 text-xs">
                                  {container.pod_full_out_at ? (
                                    <div className="flex items-center space-x-1">
                                      <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                                      <span className="text-green-400">picked up</span>
                                    </div>
                                  ) : (
                                    <div className="flex items-center space-x-1">
                                      <div className="w-3 h-3 border border-gray-400 rounded-full"></div>
                                      <span className="text-gray-400">not picked up</span>
                                    </div>
                                  )}
                                  
                                  {container.empty_terminated_at ? (
                                    <div className="flex items-center space-x-1">
                                      <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                                      <span className="text-green-400">delivered</span>
                                    </div>
                                  ) : (
                                    <div className="flex items-center space-x-1">
                                      <div className="w-3 h-3 border border-gray-400 rounded-full"></div>
                                      <span className="text-gray-400">not delivered</span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Pickup Appointment if exists */}
                              {container.pickup_appointment_at && (
                                <div className="text-xs text-gray-400 pt-2 border-t border-gray-800">
                                  <Clock className="w-3 h-3 inline mr-1" />
                                  Pickup Appointment: {formatDate(container.pickup_appointment_at)}
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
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