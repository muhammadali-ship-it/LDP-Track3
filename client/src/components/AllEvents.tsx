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
  });

  // Filter events by container if containerNumber is provided
  const events = eventsData?.events?.filter((event: ContainerEvent) => 
    !containerNumber || eventsData?.containers?.find(
      (c: Container) => c.id === event.container_id && c.container_number === containerNumber
    )
  ) || [];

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

  if (sortedEvents.length === 0) {
    return (
      <div className="h-full bg-white">
        <Tabs value="all-events" className="h-full">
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
          <TabsContent value="all-events" className="p-6 bg-gray-50">
            <Card className="bg-white border-gray-200">
              <CardContent className="p-8 text-center">
                <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No events recorded yet</p>
                <p className="text-sm text-gray-500 mt-2">Events will appear here as the shipment progresses</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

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
            {/* Timeline */}
            <div className="relative">
              {/* Green vertical line */}
              <div className="absolute left-4 top-6 bottom-0 w-0.5 bg-green-500"></div>
          
              {/* Events */}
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
                              {/* Location */}
                              {event.location && (
                                <div className="flex items-center space-x-2 text-gray-600">
                                  <MapPin className="w-3 h-3 text-gray-400" />
                                  <span className="text-xs">{event.location}</span>
                                  {event.terminal && (
                                    <span className="text-gray-500 text-xs">• {event.terminal}</span>
                                  )}
                                </div>
                              )}
                              
                              {/* Vessel info */}
                              {(event.vessel_name || event.voyage_number) && (
                                <div className="flex items-center space-x-2 text-gray-600">
                                  <Ship className="w-3 h-3 text-gray-400" />
                                  <span className="text-xs">
                                    {event.vessel_name}
                                    {event.voyage_number && ` • Voyage ${event.voyage_number}`}
                                  </span>
                                </div>
                              )}
                              
                              {/* Timestamp */}
                              <div className="text-gray-500 text-xs mt-2">
                                {formatTimestamp(event.timestamp)}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Container History Tab - Placeholder */}
        <TabsContent value="container-history" className="p-6 bg-gray-50 h-full">
          <div className="text-center py-12">
            <Container className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500">Container history at terminal will be displayed here</p>
          </div>
        </TabsContent>

        {/* Rail History Tab - Placeholder */}
        <TabsContent value="rail-history" className="p-6 bg-gray-50 h-full">
          <div className="text-center py-12">
            <Train className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500">Rail carrier history will be displayed here</p>
          </div>
        </TabsContent>

        {/* Cargo & Equipment Tab - Placeholder */}
        <TabsContent value="cargo-equipment" className="p-6 bg-gray-50 h-full">
          <div className="text-center py-12">
            <Box className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500">Cargo & equipment information will be displayed here</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}