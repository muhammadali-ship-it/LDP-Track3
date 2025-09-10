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
  Activity,
  Container,
  Loader2,
  ArrowDownUp,
  Home,
  Building,
  ShipWheel
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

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

  // Format timestamp to human-readable format
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    // Format date
    const dateStr = date.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric'
    });

    // Format time
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    // Add timezone
    const timezone = date.toLocaleTimeString('en-US', {
      timeZoneName: 'short'
    }).split(' ').pop() || '';

    // Add relative time for recent events
    if (diffDays === 0) {
      return `Today at ${timeStr} ${timezone}`;
    } else if (diffDays === 1) {
      return `Yesterday at ${timeStr} ${timezone}`;
    } else if (diffDays < 7) {
      return `${diffDays} days ago • ${dateStr} ${timeStr} ${timezone}`;
    }

    return `${dateStr} ${timeStr} ${timezone}`;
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

  // Get badge variant for event type
  const getEventBadge = (eventType: string, description: string) => {
    const type = eventType?.toLowerCase() || '';
    const desc = description?.toLowerCase() || '';
    
    // SSL (Shipping Line) events
    if (type.includes('vessel') || desc.includes('vessel') || 
        type.includes('ocean') || desc.includes('ocean')) {
      return { text: 'SSL', className: 'bg-blue-600/20 text-blue-400 border-blue-600/30' };
    }
    
    // Terminal events
    if (type.includes('terminal') || desc.includes('terminal') ||
        type.includes('gate') || desc.includes('gate')) {
      return { text: 'TERMINAL', className: 'bg-green-600/20 text-green-400 border-green-600/30' };
    }
    
    // Rail events
    if (type.includes('rail') || desc.includes('rail')) {
      return { text: 'RAIL', className: 'bg-orange-600/20 text-orange-400 border-orange-600/30' };
    }
    
    // Hold/release events
    if (type.includes('hold') || desc.includes('hold')) {
      return { text: 'HOLD', className: 'bg-yellow-600/20 text-yellow-400 border-yellow-600/30' };
    }
    if (type.includes('release') || desc.includes('release')) {
      return { text: 'RELEASED', className: 'bg-purple-600/20 text-purple-400 border-purple-600/30' };
    }
    
    // Status events
    if (type.includes('status')) {
      return { text: 'STATUS', className: 'bg-gray-600/20 text-gray-400 border-gray-600/30' };
    }
    
    return null;
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex space-x-4">
              <Skeleton className="w-12 h-12 rounded-full" />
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
      <div className="p-6">
        <Card className="bg-red-950/50 border-red-900/50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <p className="text-red-400">Failed to load events</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (sortedEvents.length === 0) {
    return (
      <div className="p-6">
        <Card className="bg-[#1a1f2e] border-gray-800">
          <CardContent className="p-8 text-center">
            <Clock className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No events recorded yet</p>
            <p className="text-sm text-gray-500 mt-2">Events will appear here as the shipment progresses</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-200px)]">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white mb-2">All Events</h3>
          <p className="text-sm text-gray-400">
            Complete timeline of {sortedEvents.length} transport events
            {containerNumber && ` for container ${containerNumber}`}
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-gray-700"></div>
          
          {/* Events */}
          <div className="space-y-6">
            {sortedEvents.map((event: ContainerEvent, index: number) => {
              const badge = getEventBadge(event.event_type, event.description);
              const isFirst = index === 0;
              const isLast = index === sortedEvents.length - 1;
              
              return (
                <div key={event.id} className="relative flex">
                  {/* Timeline dot */}
                  <div className="absolute left-6 w-3 h-3 -translate-x-1/2 mt-2">
                    <div className={`w-full h-full rounded-full ${getEventColor(event.event_type, event.description)} 
                      ${isFirst ? 'ring-4 ring-opacity-30' : ''} 
                      ${isFirst ? 'ring-blue-500' : ''}`}>
                    </div>
                  </div>
                  
                  {/* Event content */}
                  <div className="ml-14 flex-1">
                    <Card className={`bg-[#1a1f2e] border-gray-800 hover:border-gray-700 transition-colors
                      ${isFirst ? 'ring-1 ring-blue-500/20' : ''}`}>
                      <CardContent className="p-4">
                        {/* Event header */}
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-lg ${getEventColor(event.event_type, event.description)} bg-opacity-20`}>
                              {getEventIcon(event.event_type, event.description)}
                            </div>
                            <div>
                              <h4 className="text-white font-medium">
                                {event.description || event.event_type || 'Event'}
                              </h4>
                              {badge && (
                                <Badge variant="outline" className={`mt-1 text-xs ${badge.className}`}>
                                  {badge.text}
                                </Badge>
                              )}
                            </div>
                          </div>
                          {isFirst && (
                            <Badge className="bg-blue-600/20 text-blue-400 border-blue-600/30">
                              Latest
                            </Badge>
                          )}
                        </div>
                        
                        {/* Event details */}
                        <div className="space-y-2 text-sm">
                          {/* Location */}
                          {event.location && (
                            <div className="flex items-center space-x-2 text-gray-400">
                              <MapPin className="w-3 h-3" />
                              <span>{event.location}</span>
                              {event.terminal && (
                                <span className="text-gray-500">• {event.terminal}</span>
                              )}
                            </div>
                          )}
                          
                          {/* Vessel info */}
                          {(event.vessel_name || event.voyage_number) && (
                            <div className="flex items-center space-x-2 text-gray-400">
                              <Ship className="w-3 h-3" />
                              <span>
                                {event.vessel_name}
                                {event.voyage_number && ` • Voyage ${event.voyage_number}`}
                              </span>
                            </div>
                          )}
                          
                          {/* Timestamp */}
                          <div className="flex items-center space-x-2 text-gray-500">
                            <Calendar className="w-3 h-3" />
                            <span>{formatTimestamp(event.timestamp)}</span>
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
    </ScrollArea>
  );
}