import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Package, 
  Ship,
  MapPin,
  Calendar,
  Clock,
  Truck,
  Anchor,
  Navigation,
  AlertCircle,
  CheckCircle,
  Check,
  Activity,
  Container,
  Loader2,
  ArrowDownUp,
  Home,
  Building,
  ShipWheel,
  Train,
  Box,
  CircleCheck
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AllEventsProps {
  shipmentId: string;
  containerNumber?: string;
}

interface ContainerEvent {
  id: string;
  container_id: string;
  shipment_id: string;
  event_type: string;
  description: string;
  location: string;
  timestamp: string;
  vessel_name?: string;
  voyage_number?: string;
  terminal?: string;
  raw_data?: any;
}

interface Container {
  id: string;
  container_number: string;
  shipment_id: string;
  bol_number?: string;
  customer_name?: string;
  tags?: string;
  shipping_line_name?: string;
  pol_port_name?: string;
  pod_port_name?: string;
  destination_name?: string;
  pod_eta_at?: string;
  status?: string;
  equipment_type?: string;
  last_free_day_on?: string;
  pickup_appointment_at?: string;
  available_for_pickup?: boolean;
  holds_at_pod_terminal?: string;
}

interface ShipmentDetailsResponse {
  containers: Container[];
  events: ContainerEvent[];
}

export default function AllEvents({ shipmentId, containerNumber }: AllEventsProps) {
  const [activeTab, setActiveTab] = useState("all-events");
  
  // Fetch events data
  const { data: eventsData, isLoading, error } = useQuery<ShipmentDetailsResponse>({
    queryKey: ['/api/shipments', shipmentId],
    queryFn: () => fetch(`/api/shipments/${shipmentId}`).then(res => res.json()),
    enabled: !!shipmentId,
  });

  // Extract events with fallback for different response shapes
  const responseData = eventsData as any;
  const allEvents = responseData?.events || responseData?.containerEvents || responseData?.shipment?.events || [];
  const allContainers = responseData?.containers || responseData?.shipment?.containers || [];

  // Filter events by container if containerNumber is provided
  const events = allEvents.filter((event: ContainerEvent) => 
    !containerNumber || allContainers.find(
      (c: Container) => c.id === event.container_id && c.container_number === containerNumber
    )
  );

  // Sort events by timestamp (newest first)
  const sortedEvents = [...events].sort((a: ContainerEvent, b: ContainerEvent) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  // Format timestamp to Terminal49 format: "Sep 05 12:00 PM EST"
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    
    // Format: Sep 05 12:00 PM EST
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[date.getMonth()];
    const day = date.getDate().toString().padStart(2, '0');
    
    let hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    const hoursStr = hours.toString().padStart(2, '0');
    
    // Get timezone abbreviation
    const tzAbbr = date.toLocaleTimeString('en-US', { timeZoneName: 'short' }).split(' ').pop() || 'EST';
    
    return `${month} ${day} ${hoursStr}:${minutes} ${ampm} ${tzAbbr}`;
  };

  // Get icon for event type
  const getEventIcon = (eventType: string, description: string) => {
    const type = eventType?.toLowerCase() || '';
    const desc = description?.toLowerCase() || '';
    
    // Check for specific event types
    if (type.includes('vessel') || desc.includes('vessel')) {
      if (desc.includes('discharge')) return <Anchor className="w-4 h-4" />;
      if (desc.includes('load')) return <ShipWheel className="w-4 h-4" />;
      if (desc.includes('depart')) return <Ship className="w-4 h-4" />;
      if (desc.includes('arriv')) return <Navigation className="w-4 h-4" />;
      return <Ship className="w-4 h-4" />;
    }
    
    if (type.includes('container') || type.includes('gate')) {
      if (desc.includes('empty in')) return <ArrowDownUp className="w-4 h-4" />;
      if (desc.includes('full out') || desc.includes('gate out')) return <Truck className="w-4 h-4" />;
      if (desc.includes('gate in')) return <Home className="w-4 h-4" />;
      return <Container className="w-4 h-4" />;
    }
    
    if (type.includes('rail') || desc.includes('rail')) {
      return <Activity className="w-4 h-4" />;
    }
    
    if (type.includes('terminal') || desc.includes('terminal')) {
      return <Building className="w-4 h-4" />;
    }
    
    if (type.includes('hold') || desc.includes('hold')) {
      return <AlertCircle className="w-4 h-4" />;
    }
    
    if (type.includes('release') || desc.includes('release')) {
      return <CheckCircle className="w-4 h-4" />;
    }
    
    // Default icons based on description patterns
    if (desc.includes('pickup') || desc.includes('deliver')) return <Truck className="w-4 h-4" />;
    if (desc.includes('arrival') || desc.includes('arrive')) return <MapPin className="w-4 h-4" />;
    if (desc.includes('departure') || desc.includes('depart')) return <Navigation className="w-4 h-4" />;
    
    return <Package className="w-4 h-4" />;
  };

  // Get color for event type
  const getEventColor = (eventType: string, description: string) => {
    const type = eventType?.toLowerCase() || '';
    const desc = description?.toLowerCase() || '';
    
    // Critical events
    if (type.includes('hold') || desc.includes('hold')) {
      return 'bg-yellow-500';
    }
    
    // Vessel events
    if (type.includes('vessel') || desc.includes('vessel')) {
      return 'bg-blue-500';
    }
    
    // Container movements
    if (desc.includes('empty in') || desc.includes('empty return')) {
      return 'bg-gray-500';
    }
    if (desc.includes('full out') || desc.includes('gate out') || desc.includes('pickup')) {
      return 'bg-green-500';
    }
    if (desc.includes('gate in') || desc.includes('return')) {
      return 'bg-purple-500';
    }
    
    // Rail events
    if (type.includes('rail') || desc.includes('rail')) {
      return 'bg-orange-500';
    }
    
    // Terminal events
    if (type.includes('terminal') || desc.includes('terminal')) {
      return 'bg-cyan-500';
    }
    
    // Default
    return 'bg-gray-400';
  };

  // Get badge variant for event type (Terminal49 style)
  const getEventBadge = (eventType: string, description: string) => {
    const type = eventType?.toLowerCase() || '';
    const desc = description?.toLowerCase() || '';
    
    // SSL (Shipping Line) events - Blue background
    if (type.includes('vessel') || desc.includes('vessel') || 
        type.includes('ocean') || desc.includes('ocean') ||
        desc.includes('load') || desc.includes('discharge')) {
      return { text: 'SSL', className: 'bg-blue-500 text-white font-semibold px-2 py-0.5 text-[10px]' };
    }
    
    // AIS events - Teal background
    if (type.includes('ais') || desc.includes('position')) {
      return { text: 'AIS', className: 'bg-teal-500 text-white font-semibold px-2 py-0.5 text-[10px]' };
    }
    
    // Terminal events - Green background
    if (type.includes('terminal') || desc.includes('terminal') ||
        type.includes('gate') || desc.includes('gate')) {
      return { text: 'TERMINAL', className: 'bg-green-500 text-white font-semibold px-2 py-0.5 text-[10px]' };
    }
    
    // Rail events - Orange background
    if (type.includes('rail') || desc.includes('rail')) {
      return { text: 'RAIL', className: 'bg-orange-500 text-white font-semibold px-2 py-0.5 text-[10px]' };
    }
    
    // Hold/release events
    if (type.includes('hold') || desc.includes('hold')) {
      return { text: 'HOLD', className: 'bg-yellow-500 text-white font-semibold px-2 py-0.5 text-[10px]' };
    }
    if (type.includes('release') || desc.includes('release')) {
      return { text: 'RELEASED', className: 'bg-purple-500 text-white font-semibold px-2 py-0.5 text-[10px]' };
    }
    
    // Status events
    if (type.includes('status')) {
      return { text: 'STATUS', className: 'bg-gray-500 text-white font-semibold px-2 py-0.5 text-[10px]' };
    }
    
    return null;
  };

  if (isLoading) {
    return (
      <div className="h-full bg-white p-6">
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex space-x-4">
              <Skeleton className="w-8 h-8 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full bg-white p-6">
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <p className="text-red-600">Failed to load events</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Always render the same Tabs structure for consistent UI
  return (
    <div className="h-full bg-white">
      {/* Terminal49 Style Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
        <TabsList className="w-full justify-start rounded-none border-b border-gray-200 bg-white h-12 px-0">
          <TabsTrigger 
            value="all-events" 
            className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-500 rounded-none px-6 font-medium text-gray-600 data-[state=active]:text-gray-900"
          >
            All Events
          </TabsTrigger>
          <TabsTrigger 
            value="container-history" 
            className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-500 rounded-none px-6 font-medium text-gray-600 data-[state=active]:text-gray-900"
          >
            Container History at Terminal
          </TabsTrigger>
          <TabsTrigger 
            value="rail-history" 
            className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-500 rounded-none px-6 font-medium text-gray-600 data-[state=active]:text-gray-900"
          >
            Rail Carrier History
          </TabsTrigger>
          <TabsTrigger 
            value="cargo-equipment" 
            className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-green-500 rounded-none px-6 font-medium text-gray-600 data-[state=active]:text-gray-900"
          >
            Cargo & Equipment
          </TabsTrigger>
        </TabsList>

        {/* All Events Tab Content */}
        <TabsContent value="all-events" className="p-0 m-0 h-[calc(100%-48px)] overflow-y-auto">
          <div className="p-6 bg-gray-50 min-h-full">
            {sortedEvents.length === 0 ? (
              // Empty state
              <Card className="bg-white border-gray-200">
                <CardContent className="p-8 text-center">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No events recorded yet</p>
                  <p className="text-sm text-gray-500 mt-2">Events will appear here as the shipment progresses</p>
                </CardContent>
              </Card>
            ) : (
              // Vertical timeline with events (top to bottom)
              <div className="relative">
                {/* Green vertical line */}
                <div className="absolute left-4 top-6 bottom-0 w-0.5 bg-green-500"></div>
            
                {/* Events displayed vertically */}
                <div className="space-y-4">
                  {sortedEvents.map((event: ContainerEvent, index: number) => {
                  const badge = getEventBadge(event.event_type, event.description);
                  const isFirst = index === 0;
                  const isLast = index === sortedEvents.length - 1;
                  
                  return (
                    <div key={event.id} className="relative flex">
                      {/* Timeline dot - Terminal49 style */}
                      <div className="absolute left-4 -translate-x-1/2">
                        {isFirst ? (
                          // Latest event - larger green circle with checkmark
                          <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center shadow-lg">
                            <Check className="w-5 h-5 text-white" />
                          </div>
                        ) : (
                          // Regular event - smaller green dot
                          <div className="w-3 h-3 rounded-full bg-green-500 mt-2.5" />
                        )}
                      </div>
                  
                      {/* Event content - Terminal49 style card */}
                      <div className="ml-12 flex-1">
                        <Card className="bg-white border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                          <CardContent className="p-4">
                            {/* Event header with badge */}
                            <div className="flex items-start gap-3 mb-2">
                              {badge && (
                                <Badge className={`${badge.className} rounded-sm`}>
                                  {badge.text}
                                </Badge>
                              )}
                              <div className="flex-1">
                                <h4 className="text-gray-900 font-medium text-sm">
                                  {event.description || event.event_type || 'Event'}
                                </h4>
                              </div>
                            </div>
                        
                            {/* Event details */}
                            <div className="space-y-1 text-sm">
                              {(() => {
                                // Extract terminal info with fallbacks
                                const getTerminalInfo = (event: any) => {
                                  if (event.terminal) return event.terminal;
                                  if (event.raw_data) {
                                    try {
                                      const rawData = typeof event.raw_data === 'string' ? JSON.parse(event.raw_data) : event.raw_data;
                                      return rawData?.facility_name || rawData?.pod_terminal_name || rawData?.terminal?.name || null;
                                    } catch {
                                      return null;
                                    }
                                  }
                                  return null;
                                };
                                
                                const terminalInfo = getTerminalInfo(event);
                                // Parse raw_data for detailed information
                                let rawData: any = {};
                                try {
                                  rawData = event.raw_data ? JSON.parse(event.raw_data) : {};
                                } catch {}
                                
                                const locationCode = rawData.location_locode || event.location;
                                const voyageNumber = rawData.voyage_number || event.voyage_number;
                                const vesselName = rawData.vessel_name || event.vessel_name;
                                
                                // Map location codes to full names
                                const locationMap: {[key: string]: string} = {
                                  'USLAX': 'Los Angeles',
                                  'USNYC': 'New York/New Jersey',
                                  'CNSHG': 'Shanghai', 
                                  'THLCH': 'Laem Chabang',
                                  'PKQCT': 'Port Qasim',
                                  'USCHA': 'Charleston',
                                  'USSAV': 'Savannah',
                                  'USMIA': 'Miami'
                                };
                                
                                const locationName = locationCode ? locationMap[locationCode] || locationCode : null;
                                const fullLocation = locationName && locationCode ? `${locationName} (${locationCode})` : locationName || locationCode;
                                
                                return (
                                  <>
                                    {/* Location */}
                                    {fullLocation && (
                                      <div className="flex items-center space-x-2 text-gray-600">
                                        <MapPin className="w-3 h-3 text-gray-400" />
                                        <span className="text-xs font-medium">{fullLocation}</span>
                                        {terminalInfo && (
                                          <span className="text-gray-500 text-xs">• {terminalInfo}</span>
                                        )}
                                      </div>
                                    )}
                                    
                                    {/* Vessel info */}
                                    {(vesselName || voyageNumber) && (
                                      <div className="flex items-center space-x-2 text-gray-600">
                                        <Ship className="w-3 h-3 text-gray-400" />
                                        <span className="text-xs">
                                          {vesselName && <span className="font-medium">{vesselName}</span>}
                                          {voyageNumber && (
                                            <span className="text-gray-500">
                                              {vesselName ? ' / ' : ''}{voyageNumber}
                                            </span>
                                          )}
                                        </span>
                                      </div>
                                    )}
                                    
                                    {/* Timestamp */}
                                    <div className="text-gray-500 text-xs mt-2">
                                      {formatTimestamp(event.timestamp)}
                                    </div>
                                  </>
                                );
                              })()}
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  );
                })}
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Container History Tab - Terminal49 Table */}
        <TabsContent value="container-history" className="p-0 m-0 h-[calc(100%-48px)] overflow-y-auto">
          <div className="p-6 bg-gray-50 h-full">
            <div className="bg-white rounded-lg shadow-sm h-full flex flex-col">
              <div className="p-4 border-b border-gray-200 flex-shrink-0">
                <p className="text-sm text-gray-600">
                  The container history can show updates around holds, fees, and availability that are not represented in the All Events view.
                </p>
              </div>
              
              {/* Terminal49-style Table */}
              <div className="flex-1 overflow-y-auto">
                <table className="w-full table-fixed">
                <colgroup>
                  <col className="w-[15%]" />
                  <col className="w-[40%]" />
                  <col className="w-[20%]" />
                  <col className="w-[25%]" />
                </colgroup>
                <thead>
                  <tr className="bg-gray-100 border-b border-gray-200">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Holds</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">LFD</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {sortedEvents.slice(0, 15).map((event: ContainerEvent, index: number) => {
                    // Find the container for this event
                    const container = eventsData?.containers?.find((c: Container) => c.id === event.container_id);
                    const isAvailable = container?.available_for_pickup ?? false;
                    
                    // Parse holds from container data
                    let holds: any[] = [];
                    try {
                      if (container?.holds_at_pod_terminal && typeof container.holds_at_pod_terminal === 'string') {
                        const parsedHolds = JSON.parse(container.holds_at_pod_terminal);
                        if (Array.isArray(parsedHolds)) {
                          holds = parsedHolds;
                        }
                      }
                    } catch {}
                    
                    // Format LFD date
                    const lfdDate = container?.last_free_day_on;
                    const formattedLFD = lfdDate ? new Date(lfdDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric'
                    }) : '-';
                    
                    // Extract location from event
                    const location = event.location || 'Terminal';
                    
                    return (
                      <tr key={`${event.id}-${index}`} className="hover:bg-gray-50" data-testid={`row-container-history-${index}`}>
                        {/* Status */}
                        <td className="px-4 py-3 whitespace-nowrap" title={isAvailable ? 'Available for pickup' : 'Not available for pickup'}>
                          <Badge className={`text-xs px-2 py-1 ${
                            isAvailable 
                              ? 'bg-green-100 text-green-700 border-green-200' 
                              : 'bg-gray-100 text-gray-600 border-gray-300'
                          }`} data-testid={`badge-status-${index}`}>
                            {isAvailable ? 'Available' : 'Not Available'}
                          </Badge>
                        </td>
                        
                        {/* Holds */}
                        <td className="px-4 py-3 text-sm text-gray-900 max-w-[200px]" data-testid={`text-holds-${index}`}>
                          {holds.length > 0 ? (
                            <div className="flex flex-wrap gap-1 truncate" title={holds.map(h => h.description || h.name || h.type).join(', ')}>
                              {holds.slice(0, 2).map((hold, holdIdx) => (
                                <Badge key={holdIdx} className="bg-red-100 text-red-600 text-xs whitespace-nowrap">
                                  {(hold.description || hold.name || hold.type || 'Hold').slice(0, 15)}
                                  {(hold.description || hold.name || hold.type || '').length > 15 ? '...' : ''}
                                </Badge>
                              ))}
                              {holds.length > 2 && (
                                <Badge className="bg-gray-100 text-gray-600 text-xs whitespace-nowrap">
                                  +{holds.length - 2}
                                </Badge>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-500">No Holds</span>
                          )}
                        </td>
                        
                        {/* LFD */}
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900" data-testid={`text-lfd-${index}`} title={lfdDate ? `Last Free Day: ${lfdDate}` : 'No LFD set'}>
                          {formattedLFD !== '-' ? (
                            <span className="font-medium text-orange-600">LFD: {formattedLFD}</span>
                          ) : (
                            <span className="text-gray-500">-</span>
                          )}
                        </td>
                        
                        {/* Date */}
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900" data-testid={`text-date-${index}`} title={event.timestamp}>
                          {formatTimestamp(event.timestamp)}
                        </td>
                      </tr>
                    );
                  })}
                  
                  {sortedEvents.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                        No container history available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Rail History Tab - Horizontal Scrollable */}
        <TabsContent value="rail-history" className="p-0 m-0 h-[calc(100%-48px)] overflow-y-auto">
          <div className="p-6 bg-gray-50 h-full">
            <div className="overflow-x-auto pb-4 bg-gray-50">
              <div className="flex space-x-4 min-w-max bg-gray-50">
                {/* Placeholder cards for rail history */}
                <div className="flex-shrink-0 w-72">
                  <Card className="bg-white border-gray-200 shadow-sm h-auto">
                    <CardContent className="p-6 text-center">
                      <Train className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 font-medium">Rail carrier history</p>
                      <p className="text-sm text-gray-500 mt-1">Information will appear here</p>
                    </CardContent>
                  </Card>
                </div>
                <div className="flex-shrink-0 w-72">
                  <Card className="bg-white border-gray-200 shadow-sm h-auto">
                    <CardContent className="p-6 text-center">
                      <Train className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 font-medium">Rail movements</p>
                      <p className="text-sm text-gray-500 mt-1">Track rail transportation</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Cargo & Equipment Tab - Horizontal Scrollable */}
        <TabsContent value="cargo-equipment" className="p-0 m-0 h-[calc(100%-48px)] overflow-y-auto">
          <div className="p-6 bg-gray-50 h-full">
            <div className="overflow-x-auto pb-4 bg-gray-50">
              <div className="flex space-x-4 min-w-max bg-gray-50">
            {eventsData?.containers?.map((container: Container, idx: number) => (
              <div key={container.id} className="flex-shrink-0 w-80 bg-white rounded-lg shadow-sm p-6">
                {/* Container Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <Container className="w-5 h-5 text-gray-400" />
                    <h3 className="text-lg font-medium text-gray-900" data-testid={`heading-container-${idx}`}>
                      {container.container_number || `Container ${idx + 1}`}
                    </h3>
                  </div>
                  <Badge variant="outline" className="text-sm">
                    {container.equipment_type || '40\' DH'}
                  </Badge>
                </div>

                {/* Cargo & Equipment Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Shipping Information */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900 border-b border-gray-200 pb-2">
                      Shipping Information
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="text-gray-500">Shipping Line:</span>
                        <p className="font-medium text-gray-900" data-testid={`text-shipping-line-${idx}`}>
                          {container.shipping_line_name || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">Shipment Number:</span>
                        <p className="font-medium text-gray-900" data-testid={`text-bol-${idx}`}>
                          {container.bol_number || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">Customer:</span>
                        <p className="font-medium text-gray-900" data-testid={`text-customer-${idx}`}>
                          {container.customer_name || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Equipment Details */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900 border-b border-gray-200 pb-2">
                      Equipment Details
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="text-gray-500">Container Type:</span>
                        <p className="font-medium text-gray-900" data-testid={`text-equipment-type-${idx}`}>
                          {container.equipment_type || '40\' DH'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">Status:</span>
                        <Badge className={`ml-2 ${
                          container.status === 'delivered' ? 'bg-green-100 text-green-700' :
                          container.status === 'in_transit' ? 'bg-blue-100 text-blue-700' :
                          container.status === 'at_pod' ? 'bg-orange-100 text-orange-700' :
                          'bg-gray-100 text-gray-700'
                        }`} data-testid={`badge-container-status-${idx}`}>
                          {container.status === 'delivered' ? 'Delivered' :
                           container.status === 'in_transit' ? 'In Transit' :
                           container.status === 'at_pod' ? 'At Port' :
                           container.status || 'Active'}
                        </Badge>
                      </div>
                      <div>
                        <span className="text-gray-500">Availability:</span>
                        <Badge className={`ml-2 ${
                          container.available_for_pickup 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-red-100 text-red-700'
                        }`} data-testid={`badge-availability-${idx}`}>
                          {container.available_for_pickup ? 'Available' : 'Not Available'}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Location & Dates */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900 border-b border-gray-200 pb-2">
                      Location & Dates
                    </h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="text-gray-500">POL (Port of Loading):</span>
                        <p className="font-medium text-gray-900" data-testid={`text-pol-${idx}`}>
                          {container.pol_port_name || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">POD (Port of Discharge):</span>
                        <p className="font-medium text-gray-900" data-testid={`text-pod-${idx}`}>
                          {container.pod_port_name || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">Final Destination:</span>
                        <p className="font-medium text-gray-900" data-testid={`text-destination-${idx}`}>
                          {container.destination_name || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">POD ETA:</span>
                        <p className="font-medium text-gray-900" data-testid={`text-pod-eta-${idx}`}>
                          {container.pod_eta_at ? new Date(container.pod_eta_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          }) : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">Last Free Day:</span>
                        <p className="font-medium text-gray-900" data-testid={`text-lfd-date-${idx}`}>
                          {container.last_free_day_on ? new Date(container.last_free_day_on).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          }) : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reference Numbers */}
                {container.tags && (() => {
                  try {
                    const refs = typeof container.tags === 'string' ? JSON.parse(container.tags) : container.tags;
                    if (Array.isArray(refs) && refs.length > 0) {
                      return (
                        <div className="mt-6 pt-4 border-t border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-3">Reference Numbers</h4>
                          <div className="flex flex-wrap gap-2">
                            {refs.map((ref: any, refIdx: number) => (
                              <Badge key={refIdx} variant="outline" className="text-xs" data-testid={`badge-ref-${idx}-${refIdx}`}>
                                {typeof ref === 'string' ? ref : ref.name || ref.value || 'Reference'}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      );
                    }
                  } catch {}
                  return null;
                })()}
              </div>
            )) || (
              <div className="flex-shrink-0 w-80">
                <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                  <Box className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500">No cargo & equipment information available</p>
                </div>
              </div>
            )}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}