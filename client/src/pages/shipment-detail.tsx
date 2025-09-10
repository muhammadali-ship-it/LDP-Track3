import { useState, useEffect } from 'react';
import { useParams, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, MapPin, Package, Ship, Truck, Calendar, Clock, CheckCircle, AlertCircle, Info, Navigation, Anchor, Container as ContainerIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ShipmentMap from '@/components/ShipmentMap';

export default function ShipmentDetail() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('events');

  // Fetch shipment details with containers and events
  const { data, isLoading, error } = useQuery({
    queryKey: ['/api/shipments', id],
    queryFn: async () => {
      const response = await fetch(`/api/shipments/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch shipment details');
      }
      return response.json();
    },
    enabled: !!id,
  });

  const containers = data?.containers || [];
  const events = data?.events || [];
  const primaryContainer = containers[0] || {};

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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
      }),
      timezone: date.toLocaleTimeString('en-US', {
        timeZoneName: 'short'
      }).split(' ').pop()
    };
  };

  const getStatusColor = (status: string | null) => {
    switch(status?.toLowerCase()) {
      case 'active': return 'text-green-400 bg-green-400/10';
      case 'completed': return 'text-blue-400 bg-blue-400/10';
      case 'hold': return 'text-yellow-400 bg-yellow-400/10';
      case 'cancelled': return 'text-red-400 bg-red-400/10';
      default: return 'text-gray-400 bg-gray-400/10';
    }
  };

  const getEventTypeColor = (eventType: string) => {
    const type = eventType?.toLowerCase() || '';
    if (type.includes('discharge')) return 'bg-emerald-500';
    if (type.includes('berth')) return 'bg-purple-500';
    if (type.includes('arrival') || type.includes('arrive')) return 'bg-purple-500';
    if (type.includes('departure') || type.includes('depart')) return 'bg-blue-500';
    if (type.includes('load')) return 'bg-blue-500';
    if (type.includes('tranship')) return 'bg-blue-500';
    if (type.includes('empty')) return 'bg-blue-500';
    if (type.includes('full')) return 'bg-blue-500';
    return 'bg-gray-500';
  };

  const getEventIcon = (eventType: string) => {
    const type = eventType?.toLowerCase() || '';
    if (type.includes('vessel')) return '🚢';
    if (type.includes('tranship')) return '🔄';
    if (type.includes('truck')) return '🚚';
    if (type.includes('rail')) return '🚂';
    if (type.includes('empty')) return '📦';
    if (type.includes('full')) return '📦';
    return '📍';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading shipment details...</div>
      </div>
    );
  }

  if (error || containers.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-red-500">Shipment not found</div>
      </div>
    );
  }

  // Parse tags safely
  let parsedTags = [];
  if (primaryContainer.tags) {
    try {
      const tags = JSON.parse(primaryContainer.tags);
      parsedTags = Array.isArray(tags) ? tags : [];
    } catch {
      parsedTags = primaryContainer.tags.split(',').map((t: string) => t.trim());
    }
  }

  // Sort events by timestamp
  const sortedEvents = [...events].sort((a, b) => {
    const dateA = new Date(a.timestamp || 0).getTime();
    const dateB = new Date(b.timestamp || 0).getTime();
    return dateB - dateA;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4">
            <Link href="/container-tracking">
              <Button variant="ghost" size="sm" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Tracking
              </Button>
            </Link>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Shipment Info */}
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">Shipment</div>
                <h1 className="text-2xl font-bold text-gray-900" data-testid="text-shipment-title">
                  {primaryContainer.bol_number || id}
                </h1>
                <div className="flex flex-wrap gap-2 mt-3">
                  {parsedTags.map((tag: string, idx: number) => (
                    <Badge key={idx} variant="secondary" className="text-xs bg-blue-50 text-blue-700 border border-blue-200">
                      {tag.replace(/"/g, '').replace(/^(CUS|SR|CR|OF)-/, '').trim()}
                    </Badge>
                  ))}
                </div>
              </div>
              
              {/* Reference Numbers */}
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">Reference Numbers</div>
                <div className="text-lg font-semibold text-gray-900">
                  {primaryContainer.ref_numbers ? (
                    JSON.parse(primaryContainer.ref_numbers).map((ref: string, idx: number) => (
                      <div key={idx}>{ref}</div>
                    ))
                  ) : (
                    <div>-</div>
                  )}
                </div>
              </div>
              
              {/* Steamship Line & Rail Carrier */}
              <div>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">Steamship Line</div>
                    <div className="text-lg font-semibold text-gray-900">
                      {primaryContainer.shipping_line_name ? (
                        <div>
                          {primaryContainer.shipping_line_scac} {primaryContainer.shipping_line_short_name || primaryContainer.shipping_line_name.split(' ')[0]}
                        </div>
                      ) : (
                        <div>-</div>
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">Rail Carrier</div>
                    <div className="text-lg font-semibold text-gray-900">-</div>
                  </div>
                </div>
                <div className="mt-4">
                  <Badge className={getStatusColor(primaryContainer.status)} data-testid="badge-status">
                    {primaryContainer.status || 'Unknown'}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Route Map */}
            <Card className="p-4">
              <h3 className="font-medium text-gray-900 mb-3">Shipment Route</h3>
              <div className="h-64 bg-gray-100 rounded-lg overflow-hidden">
                <ShipmentMap shipment={primaryContainer} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <div>
                    <p className="text-xs text-gray-500">Origin</p>
                    <p className="text-sm font-medium" data-testid="text-origin">
                      {primaryContainer.pol_port_name || 'N/A'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div>
                    <p className="text-xs text-gray-500">Destination</p>
                    <p className="text-sm font-medium" data-testid="text-destination">
                      {primaryContainer.pod_port_name || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Container Details */}
            <Card className="p-4">
              <h3 className="font-medium text-gray-900 mb-3">Container Information</h3>
              <div className="space-y-3">
                {containers.map((container: any, idx: number) => {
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
                  
                  // Parse fees information
                  let fees = [];
                  try {
                    if (container.fees_at_pod_terminal) {
                      const feesData = typeof container.fees_at_pod_terminal === 'string'
                        ? JSON.parse(container.fees_at_pod_terminal)
                        : container.fees_at_pod_terminal;
                      if (Array.isArray(feesData)) fees = feesData;
                    }
                  } catch {}
                  
                  return (
                    <div key={container.id} className="border rounded-lg p-3" data-testid={`card-container-${idx}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <ContainerIcon className="w-4 h-4 text-gray-500" />
                          <span className="font-medium text-sm">
                            {container.container_number || `Container ${idx + 1}`}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {container.equipment_type || '40HC'}
                          </Badge>
                          {container.status === 'on_ship' && (
                            <Badge className="bg-blue-100 text-blue-700 text-xs">
                              On Ship
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      {/* Display holds if present - Terminal49 format */}
                      {(holds.length > 0 || container.holds_at_pod_terminal) && (
                        <div className="flex gap-2 mb-2">
                          <Badge className="bg-red-100 text-red-700 text-xs px-2 py-1">
                            Other: hold
                          </Badge>
                          <Badge className="bg-red-100 text-red-700 text-xs px-2 py-1">
                            Freight: hold
                          </Badge>
                        </div>
                      )}
                      
                      {/* Display fees if present */}
                      {fees.length > 0 && (
                        <div className="flex gap-2 mb-2">
                          {fees.map((fee: any, feeIdx: number) => (
                            <Badge key={feeIdx} className="bg-orange-100 text-orange-700 text-xs">
                              {fee.type || 'Fee'}: ${fee.amount || '0'}
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-gray-500">Status:</span>
                          <span className="ml-1 font-medium">{container.status || 'Active'}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Available:</span>
                          <span className="ml-1 font-medium">
                            {container.available_for_pickup ? 'Yes' : 'No'}
                          </span>
                        </div>
                        {container.last_free_day_on && (
                          <div className="col-span-2">
                            <span className="text-gray-500">Last Free Day:</span>
                            <span className="ml-1 font-medium">
                              {formatDate(container.last_free_day_on)}
                            </span>
                          </div>
                        )}
                        {container.ref_numbers && (
                          <div className="col-span-2">
                            <span className="text-gray-500">Reference Numbers:</span>
                            <span className="ml-1 font-medium">
                              {container.ref_numbers}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Key Dates */}
            <Card className="p-4">
              <h3 className="font-medium text-gray-900 mb-3">Key Dates</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">POL ETD</span>
                  </div>
                  <span className="text-sm font-medium" data-testid="text-pol-etd">
                    {formatDate(primaryContainer.pol_etd_at)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Ship className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">POL ATD</span>
                  </div>
                  <span className="text-sm font-medium" data-testid="text-pol-atd">
                    {formatDate(primaryContainer.pol_atd_at)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">POD ETA</span>
                  </div>
                  <span className="text-sm font-medium" data-testid="text-pod-eta">
                    {formatDate(primaryContainer.pod_eta_at)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Anchor className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-600">POD ATA</span>
                  </div>
                  <span className="text-sm font-medium" data-testid="text-pod-ata">
                    {formatDate(primaryContainer.pod_ata_at)}
                  </span>
                </div>
                {primaryContainer.destination_eta_at && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Truck className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">Final Destination</span>
                    </div>
                    <span className="text-sm font-medium" data-testid="text-destination-eta">
                      {formatDate(primaryContainer.destination_eta_at)}
                    </span>
                  </div>
                )}
              </div>
            </Card>

            {/* Tabs for Events/History */}
            <Card className="p-4">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="events">All Events</TabsTrigger>
                  <TabsTrigger value="history">Container History</TabsTrigger>
                  <TabsTrigger value="cargo">Cargo & Equipment</TabsTrigger>
                </TabsList>
                
                <TabsContent value="events" className="mt-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium text-gray-900">All Events</h4>
                      <Badge variant="outline" className="text-xs">
                        {events.length} events
                      </Badge>
                    </div>
                    
                    {/* Events List */}
                    <div className="space-y-2">
                      {sortedEvents.length > 0 ? (
                        sortedEvents.map((event: any) => {
                          const eventDate = formatEventDate(event.timestamp);
                          const isCurrentEvent = sortedEvents[0].id === event.id;
                          return (
                            <div key={event.id} className={`flex items-start space-x-3 p-3 rounded-lg ${isCurrentEvent ? 'bg-green-50 border-l-4 border-green-500' : 'hover:bg-gray-50'}`} data-testid={`event-${event.id}`}>
                              <div className="relative">
                                <div className={`w-3 h-3 rounded-full ${getEventTypeColor(event.event_type)}`}></div>
                                {isCurrentEvent && (
                                  <div className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-green-500 animate-ping opacity-75"></div>
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <span className="font-medium text-sm text-gray-900">
                                      {event.event_type?.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) || 'Event'}
                                    </span>
                                    {event.description && event.description !== event.event_type && (
                                      <span className="text-xs text-gray-600 italic ml-2">
                                        ({event.description})
                                      </span>
                                    )}
                                  </div>
                                  <a href="#" className="text-xs text-blue-600 hover:text-blue-800 font-medium ml-4">
                                    SSL
                                  </a>
                                </div>
                                <p className="text-xs text-gray-600 mt-1">
                                  {event.location || 'Unknown Location'}
                                  {event.vessel_name && (
                                    <span className="ml-2">
                                      {event.vessel_name}
                                      {event.voyage_number && ` / ${event.voyage_number}`}
                                    </span>
                                  )}
                                  {event.terminal && (
                                    <span className="ml-2">
                                      {event.terminal}
                                    </span>
                                  )}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                  {typeof eventDate === 'object' ? `${eventDate.date} at ${eventDate.time} ${eventDate.timezone}` : eventDate}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          No events recorded yet
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="history" className="mt-4">
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900">Container Movement History</h4>
                    <div className="space-y-2">
                      {sortedEvents.filter((e: any) => 
                        e.event_type?.toLowerCase().includes('vessel') || 
                        e.event_type?.toLowerCase().includes('container')
                      ).map((event: any) => {
                        const eventDate = formatEventDate(event.timestamp);
                        return (
                          <div key={event.id} className="border-l-2 border-gray-200 pl-4 pb-3">
                            <div className="flex items-center space-x-2">
                              <span className="text-2xl">{getEventIcon(event.event_type)}</span>
                              <div className="flex-1">
                                <p className="font-medium text-sm">
                                  {event.description || event.event_type}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {event.location} • {typeof eventDate === 'object' ? `${eventDate.date} ${eventDate.time}` : eventDate}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {events.filter((e: any) => 
                        e.event_type?.toLowerCase().includes('vessel') || 
                        e.event_type?.toLowerCase().includes('container')
                      ).length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          No container movement history available
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="cargo" className="mt-4">
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900">Cargo & Equipment Details</h4>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-600">Shipping Line</p>
                        <p className="font-medium">
                          {primaryContainer.shipping_line_name || 'N/A'}
                          {primaryContainer.shipping_line_scac && (
                            <span className="text-xs text-gray-500 ml-2">
                              ({primaryContainer.shipping_line_scac})
                            </span>
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Equipment Type</p>
                        <p className="font-medium">{primaryContainer.equipment_type || '40HC'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Container Count</p>
                        <p className="font-medium">{containers.length}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Bill of Lading</p>
                        <p className="font-medium">{primaryContainer.bol_number || 'N/A'}</p>
                      </div>
                      {primaryContainer.ref_numbers && (
                        <div>
                          <p className="text-sm text-gray-600">Reference Numbers</p>
                          <p className="font-medium">{primaryContainer.ref_numbers}</p>
                        </div>
                      )}
                      {primaryContainer.destination_name && (
                        <div>
                          <p className="text-sm text-gray-600">Final Destination</p>
                          <p className="font-medium">
                            {primaryContainer.destination_name}
                            {primaryContainer.destination_locode && (
                              <span className="text-xs text-gray-500 ml-2">
                                ({primaryContainer.destination_locode})
                              </span>
                            )}
                          </p>
                        </div>
                      )}
                      {primaryContainer.pod_terminal && (
                        <div>
                          <p className="text-sm text-gray-600">POD Terminal</p>
                          <p className="font-medium">{primaryContainer.pod_terminal}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}