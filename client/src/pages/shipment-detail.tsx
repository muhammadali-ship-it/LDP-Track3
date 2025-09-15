import { useState } from 'react';
import { useParams, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, MapPin, Ship, Truck, Calendar, Clock, Navigation, Anchor, Container as ContainerIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ShipmentMap from '@/components/ShipmentMap';
import AllEvents from '@/components/AllEvents';

// Port mapping utility
const getPortNameFromLocode = (locode: string) => {
  const portMapping: { [key: string]: string } = {
    'PKKHI': 'Karachi, Pakistan',
    'USLAX': 'Los Angeles, USA',
    'USLGB': 'Long Beach, USA',
    'USNYC': 'New York, USA',
    'USCHS': 'Charleston, USA',
    'USOAK': 'Oakland, USA',
    'USHLC': 'Houston, USA',
    'SGSIN': 'Singapore',
    'CNSHA': 'Shanghai, China',
    'CNNGB': 'Ningbo, China',
    'CNQIN': 'Qingdao, China',
    'CNTAO': 'Qingdao, China',
    'HKHKG': 'Hong Kong',
    'JPNGO': 'Nagoya, Japan',
    'JPYOK': 'Yokohama, Japan',
    'KRINC': 'Incheon, South Korea',
    'KRPUS': 'Busan, South Korea',
    'TWKHH': 'Kaohsiung, Taiwan',
    'TWKEL': 'Keelung, Taiwan',
    'TWTPE': 'Taipei, Taiwan'
  };
  return portMapping[locode] || locode;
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

// Equipment type formatter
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

  const shipment = data?.shipment || null;
  const containers = data?.containers || [];
  const events = data?.events || [];
  const primaryContainer = containers[0] || {};

  // Infer ports from events if not available in container data
  const inferPortsFromEvents = () => {
    if (!events.length) return { origin: null, destination: null };
    
    // Sort events chronologically
    const sortedEvents = [...events].sort((a, b) => 
      new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime()
    );
    
    let origin = null;
    let destination = null;
    
    // Find origin from earliest departure
    for (const event of sortedEvents) {
      const locode = event.raw_data?.location_locode;
      if (locode && (event.event_type?.includes('departed') || event.event_type?.includes('loaded'))) {
        origin = getPortNameFromLocode(locode);
        break;
      }
    }
    
    // Find destination from latest discharge/arrival
    for (const event of sortedEvents.reverse()) {
      const locode = event.raw_data?.location_locode;
      if (locode && (event.event_type?.includes('discharged') || event.event_type?.includes('arrived'))) {
        destination = getPortNameFromLocode(locode);
        break;
      }
    }
    
    return { origin, destination };
  };
  
  const { origin: inferredOrigin, destination: inferredDestination } = inferPortsFromEvents();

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

  const formatDateWithTimezone = (dateString: string | null, portType: 'departure' | 'arrival') => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    const formatted = date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
    
    // Determine timezone based on port type and location
    let timezone = '';
    if (portType === 'departure') {
      // Vietnam ports use +07
      const polPort = primaryContainer.pol_port_name;
      if (polPort && polPort.toLowerCase().includes('vietnam') || 
          polPort && polPort.toLowerCase().includes('vung tau') ||
          primaryContainer.pol_port_locode === 'VNVUT') {
        timezone = '+07';
      } else {
        timezone = '+07'; // Default for most Asian ports
      }
    } else {
      // US West Coast ports use PDT/PST
      const podPort = primaryContainer.pod_port_name;
      if (podPort && (podPort.toLowerCase().includes('los angeles') || 
          podPort.toLowerCase().includes('long beach') ||
          podPort.toLowerCase().includes('oakland') ||
          primaryContainer.pod_port_locode === 'USLAX')) {
        timezone = 'PDT';
      } else {
        timezone = 'PDT'; // Default for US West Coast
      }
    }
    
    return `${formatted} ${timezone}`;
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

  const formatETADate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const month = date.toLocaleDateString('en-US', { month: 'long' });
    const day = date.getDate();
    const year = date.getFullYear();
    const timezone = date.toLocaleTimeString('en-US', { timeZoneName: 'short' }).split(' ').pop() || 'PDT';
    return `${month} ${day}, ${year} ${timezone}`;
  };

  const getLastUpdateInfo = () => {
    // Get the most recent event timestamp
    if (events.length > 0) {
      const mostRecentEvent = events.reduce((latest: any, event: any) => {
        if (!latest || !latest.timestamp) return event;
        if (!event.timestamp) return latest;
        return new Date(event.timestamp) > new Date(latest.timestamp) ? event : latest;
      }, null);
      
      if (mostRecentEvent && mostRecentEvent.timestamp) {
        const now = new Date();
        const updateTime = new Date(mostRecentEvent.timestamp);
        const diffMs = now.getTime() - updateTime.getTime();
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        
        let timeAgo = '';
        if (diffHours > 24) {
          const diffDays = Math.floor(diffHours / 24);
          timeAgo = `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
        } else if (diffHours > 0) {
          timeAgo = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        } else if (diffMinutes > 0) {
          timeAgo = `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
        } else {
          timeAgo = 'Just now';
        }
        
        const carrier = primaryContainer.shipping_line_scac || 'ZIMU';
        return {
          text: `Last update: ${timeAgo} from ${carrier}`,
          timestamp: updateTime.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZoneName: 'short'
          })
        };
      }
    }
    return {
      text: 'Last update: No recent updates',
      timestamp: 'No tracking data available'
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
    <div className="min-h-screen bg-[#0f1419]">
      {/* Header */}
      <div className="bg-[#0f1419] border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <Link href="/container-tracking">
              <Button variant="ghost" size="sm" className="mb-6 text-gray-400 hover:text-white hover:bg-gray-800">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Tracking
              </Button>
            </Link>
            
            {/* Shipment Header - Terminal49 Style */}
            <div className="mb-6">
              <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">Shipment</div>
              <h1 className="text-4xl font-bold text-white mb-4" data-testid="text-shipment-title">
                {primaryContainer.bol_number || id}
              </h1>
              <p className="text-gray-400 text-lg mb-4">{primaryContainer.customer_name || 'LDP Logistics'}</p>
              
              {/* Tags */}
              {parsedTags.length > 0 && (
                <div className="mb-6">
                  <div className="flex flex-wrap gap-2">
                    {parsedTags.map((tag: string, idx: number) => {
                      // Clean up the tag but keep the prefix
                      const cleanTag = tag.replace(/"/g, '').trim();
                      // Determine the badge style based on prefix
                      let badgeStyle = "bg-blue-600/20 text-blue-400 border-blue-600/30";
                      if (cleanTag.startsWith('CVX-')) {
                        badgeStyle = "bg-purple-600/20 text-purple-400 border-purple-600/30";
                      } else if (cleanTag.startsWith('SR-')) {
                        badgeStyle = "bg-green-600/20 text-green-400 border-green-600/30";
                      } else if (cleanTag.startsWith('CUS-')) {
                        badgeStyle = "bg-orange-600/20 text-orange-400 border-orange-600/30";
                      } else if (cleanTag.startsWith('CR-')) {
                        badgeStyle = "bg-red-600/20 text-red-400 border-red-600/30";
                      }
                      
                      return (
                        <Badge key={idx} className={`${badgeStyle} text-sm px-3 py-1`} data-testid={`badge-tag-${idx}`}>
                          {cleanTag}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            
            {/* Reference Numbers - Enhanced Display */}
            <div className="mb-6 p-4 bg-[#1a1f2e] rounded-lg border border-gray-800">
              <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
                <span className="font-semibold">Reference Numbers</span>
              </div>
              <div className="flex flex-wrap gap-3">
                {(() => {
                  // Combine reference numbers from shipment and container
                  let allRefs: string[] = [];
                  
                  // Get reference numbers from shipment
                  if (shipment?.reference_numbers && Array.isArray(shipment.reference_numbers)) {
                    allRefs = [...allRefs, ...shipment.reference_numbers];
                  }
                  
                  // Get reference numbers from container
                  if (primaryContainer.ref_numbers) {
                    try {
                      const containerRefs = JSON.parse(primaryContainer.ref_numbers);
                      if (Array.isArray(containerRefs)) {
                        allRefs = [...allRefs, ...containerRefs];
                      } else {
                        allRefs.push(primaryContainer.ref_numbers);
                      }
                    } catch {
                      allRefs.push(primaryContainer.ref_numbers);
                    }
                  }
                  
                  // Remove duplicates
                  const uniqueRefs = Array.from(new Set(allRefs)).filter(ref => ref && ref.trim());
                  
                  return uniqueRefs.length > 0 ? (
                    uniqueRefs.map((ref: string, idx: number) => (
                      <Badge key={idx} className="bg-gray-800 text-white border-gray-700 text-base px-4 py-2" data-testid={`badge-ref-${idx}`}>
                        {ref}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-gray-500">No reference numbers</span>
                  );
                })()}
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Steamship Line and Vessel Info */}
              <div className="col-span-1">
                <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">Steamship Line</div>
                <div className="text-xl font-bold text-white">
                  {formatSteamshipLine(primaryContainer.shipping_line_name, primaryContainer.shipping_line_scac)}
                </div>
                
                {/* Vessel/Voyage Info */}
                {(primaryContainer.pod_vessel_name || primaryContainer.pod_voyage_number) && (
                  <div className="mt-4">
                    <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">Vessel / Voyage</div>
                    <div className="text-lg font-bold text-white">
                      {primaryContainer.pod_vessel_name || '-'} / {primaryContainer.pod_voyage_number || '-'}
                    </div>
                  </div>
                )}
                
                <div className="mt-4">
                  <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">Rail Carrier</div>
                  <div className="text-lg font-bold text-white">
                    {primaryContainer.rail_carrier_name || '-'}
                  </div>
                </div>
              </div>
              
              {/* Schedule Info */}
              <div className="col-span-1">
                {/* Departure Date */}
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">Departure Date</div>
                  <div className="text-lg font-bold text-white">
                    {formatDateWithTimezone(primaryContainer.pol_atd_at || primaryContainer.pol_etd_at, 'departure')}
                  </div>
                </div>
                
                {/* Arrival Time */}
                <div className="mt-4">
                  <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">Arrival Time</div>
                  <div className="text-lg font-bold text-white">
                    {formatDateWithTimezone(primaryContainer.pod_ata_at || primaryContainer.pod_eta_at, 'arrival')}
                  </div>
                </div>
                
                {/* International Transportation Service */}
                {(() => {
                  let itsCode = null;
                  if (primaryContainer.ref_numbers) {
                    try {
                      const refs = JSON.parse(primaryContainer.ref_numbers);
                      const refsArray = Array.isArray(refs) ? refs : [primaryContainer.ref_numbers];
                      // Look for ITS code pattern (e.g., "PRMS Y309")
                      itsCode = refsArray.find((ref: string) => 
                        ref && (ref.includes('PRMS') || ref.includes('ITS') || /^[A-Z]{4}\s+[A-Z0-9]+$/i.test(ref.trim()))
                      );
                    } catch {}
                  }
                  if (itsCode) {
                    return (
                      <div className="mt-4">
                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">International Transportation Service</div>
                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">ITS Code</div>
                        <div className="text-lg font-bold text-white">{itsCode}</div>
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>
              
              {/* Status with Last Update */}
              <div className="col-span-1 flex flex-col items-end justify-between">
                <div className="mb-2">
                  <Badge className="bg-blue-600 text-white text-lg px-4 py-2" data-testid="badge-status">
                    {primaryContainer.status || 'completed'}
                  </Badge>
                </div>
                <div className="group relative">
                  <span className="text-xs text-gray-500 cursor-help" data-testid="text-last-update">
                    {getLastUpdateInfo().text}
                  </span>
                  <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block z-10">
                    <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-lg border border-gray-700">
                      {getLastUpdateInfo().timestamp}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Route Info Cards - Terminal49 Style */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-[#1a1f2e] border-gray-800">
            <CardContent className="p-6">
              <div className="text-gray-400 text-sm mb-2">Origin Port</div>
              <div className="text-white font-bold text-2xl">{primaryContainer.pol_port_name || inferredOrigin || 'N/A'}</div>
            </CardContent>
          </Card>

          <Card className="bg-[#1a1f2e] border-gray-800">
            <CardContent className="p-6">
              <div className="text-gray-400 text-sm mb-2">Destination Port</div>
              <div className="text-white font-bold text-2xl">{primaryContainer.pod_port_name || inferredDestination || 'N/A'}</div>
            </CardContent>
          </Card>

          <Card className="bg-[#1a1f2e] border-gray-800">
            <CardContent className="p-6">
              <div className="text-gray-400 text-sm mb-2">ETA</div>
              <div className="text-white font-bold text-lg" data-testid="text-eta">
                {(() => {
                  const etaDate = primaryContainer.pod_eta_at || 
                                  primaryContainer.destination_eta_at || 
                                  (containers[0]?.pod_eta_at) ||
                                  (containers[0]?.destination_eta_at);
                  
                  return formatETADate(etaDate);
                })()}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#1a1f2e] border-gray-800">
            <CardContent className="p-6">
              <div className="text-gray-400 text-sm mb-2">Status</div>
              <div className="text-green-400 font-bold text-2xl">{primaryContainer.status || 'active'}</div>
            </CardContent>
          </Card>
        </div>
        
        {/* Full Width Map - Terminal49 Style */}
        <Card className="bg-[#1a1f2e] border-gray-800 mb-8">
          <CardContent className="p-0">
            <div className="relative">
              <div className="h-80 bg-gray-800 rounded-lg overflow-hidden">
                <ShipmentMap shipment={primaryContainer} route={data?.route} />
              </div>
              {/* Map Controls/Legend */}
              <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                <div className="flex space-x-4">
                  <div className="bg-black/50 backdrop-blur-sm rounded-lg px-3 py-2 flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <div>
                      <p className="text-xs text-gray-300">{primaryContainer.pol_port_name || 'Origin'}</p>
                    </div>
                  </div>
                  <div className="bg-black/50 backdrop-blur-sm rounded-lg px-3 py-2 flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div>
                      <p className="text-xs text-gray-300">{primaryContainer.pod_port_name || 'Destination'}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-black/50 backdrop-blur-sm rounded-lg px-3 py-2">
                  <p className="text-xs text-gray-300">
                    {formatSteamshipLine(primaryContainer.shipping_line_name, primaryContainer.shipping_line_scac)}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6">

            {/* Container Details */}
            <Card className="bg-[#1a1f2e] border-gray-800 p-6">
              <h3 className="font-medium text-white mb-4">Container Information</h3>
              <div className="space-y-4">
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
                  
                  return (
                    <div key={container.id} className="border border-gray-700 rounded-lg p-4 bg-[#0f1419]" data-testid={`card-container-${idx}`}>
                      {/* Terminal49-style header */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <ContainerIcon className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-white text-base" data-testid={`text-container-${container.container_number || idx}`}>
                            {container.container_number || `Container ${idx + 1}`}
                          </span>
                        </div>
                        <Badge variant="outline" className="text-xs text-gray-300 border-gray-600" data-testid={`badge-equipment-${idx}`}>
                          {formatEquipmentType(container.equipment_type) || '40\' DH'}
                        </Badge>
                      </div>

                      {/* Terminal49-style status row with LFD */}
                      <div className="flex items-center space-x-4 mb-3">
                        {/* Available status - Terminal49 style */}
                        <Badge 
                          className={`${
                            container.available_for_pickup 
                              ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' 
                              : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                          } text-xs px-2 py-1`}
                          data-testid={`badge-availability-${idx}`}
                        >
                          {container.available_for_pickup ? 'Available' : 'Not Available'}
                        </Badge>

                        {/* LFD - Terminal49 style prominent display */}
                        {(container.last_free_day_on || container.pickup_lfd) && (
                          <div className="flex items-center space-x-2" data-testid={`section-lfd-${idx}`}>
                            {(() => {
                              const lfdDate = container.last_free_day_on || container.pickup_lfd;
                              if (!lfdDate) return null;
                              
                              let formattedDate = lfdDate;
                              let daysUntilLFD = 999; // Default to future if can't calculate
                              
                              try {
                                const lfd = new Date(lfdDate);
                                const today = new Date();
                                today.setHours(0, 0, 0, 0); // Reset to start of day for accurate comparison
                                lfd.setHours(0, 0, 0, 0);
                                
                                daysUntilLFD = Math.ceil((lfd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                                formattedDate = lfd.toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric'
                                });
                              } catch {
                                // Keep original date format if parsing fails
                              }
                              
                              // Determine badge color based on urgency - exact Terminal49 styling
                              let badgeClasses = '';
                              let iconClasses = '';
                              
                              if (daysUntilLFD <= -1) {
                                // Overdue - Red
                                badgeClasses = 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700';
                                iconClasses = 'w-2 h-2 bg-red-500 rounded-full';
                              } else if (daysUntilLFD <= 1) {
                                // Due today/tomorrow - Amber
                                badgeClasses = 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700';
                                iconClasses = 'w-2 h-2 bg-amber-500 rounded-full';
                              } else if (daysUntilLFD <= 4) {
                                // Approaching - Yellow
                                badgeClasses = 'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700';
                                iconClasses = 'w-2 h-2 bg-yellow-500 rounded-full';
                              } else {
                                // Future - Green (safe)
                                badgeClasses = 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700';
                                iconClasses = 'w-2 h-2 bg-green-500 rounded-full';
                              }
                              
                              return (
                                <div className="flex items-center space-x-2">
                                  <div className={iconClasses}></div>
                                  <span className="text-sm font-medium text-white">
                                    LFD: {formattedDate}
                                  </span>
                                </div>
                              );
                            })()}
                          </div>
                        )}

                        {/* Terminal info */}
                        {container.pod_terminal && (
                          <div className="flex items-center space-x-1">
                            <span className="text-xs text-gray-400">Terminal:</span>
                            <span className="text-xs font-medium text-white" data-testid={`text-terminal-${idx}`}>
                              {container.pod_terminal}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      {/* Display holds if present - Terminal49 format */}
                      {holds.length > 0 && (
                        <div className="mb-3" data-testid={`section-holds-${idx}`}>
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="text-xs text-gray-400">Holds:</span>
                            <Badge 
                              variant="outline" 
                              className="text-xs text-yellow-600 border-yellow-600 bg-yellow-50 dark:bg-yellow-900 dark:text-yellow-300"
                              data-testid={`badge-holds-count-${idx}`}
                            >
                              {holds.length} active
                            </Badge>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {holds.map((hold: any, holdIdx: number) => (
                              <Badge 
                                key={holdIdx} 
                                className="bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 text-xs px-2 py-1"
                                data-testid={`chip-hold-${hold.name || hold.type}-${holdIdx}`}
                              >
                                {hold.name === 'freight' ? 'Freight hold' : 
                                 hold.name === 'customs' ? 'Customs hold' :
                                 hold.type === 'freight' ? 'Freight hold' :
                                 hold.type === 'customs' ? 'Customs hold' : 
                                 `${hold.name || hold.type || 'Unknown'} hold`}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Additional details in compact format */}
                      <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-gray-700">
                        <div>
                          <span className="text-gray-400">Status:</span>
                          <span className="ml-1 font-medium text-white" data-testid={`text-status-${idx}`}>
                            {container.status === 'delivered' ? 'Delivered' :
                             container.status === 'in_transit' ? 'In Transit' :
                             container.status === 'at_pod' ? 'At Port' :
                             container.status || 'Active'}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">Pickup:</span>
                          <span className="ml-1 font-medium text-white" data-testid={`text-pickup-${idx}`}>
                            {container.pickup_appointment_at ? formatDate(container.pickup_appointment_at) : 
                             container.available_for_pickup ? 'Not scheduled' : 'Not available'}
                          </span>
                        </div>
                        {container.ref_numbers && (() => {
                          try {
                            const refs = typeof container.ref_numbers === 'string' 
                              ? JSON.parse(container.ref_numbers) 
                              : container.ref_numbers;
                            if (Array.isArray(refs) && refs.length > 0) {
                              return (
                                <div className="col-span-2">
                                  <span className="text-gray-400">Reference:</span>
                                  <span className="ml-1 font-medium text-white" data-testid={`text-reference-${idx}`}>
                                    {refs.join(', ')}
                                  </span>
                                </div>
                              );
                            }
                          } catch {}
                          return null;
                        })()}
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
            <Card className="bg-[#1a1f2e] border-gray-800 p-6">
              <h3 className="font-medium text-white mb-4">Key Dates</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-400">POL ETD</span>
                  </div>
                  <span className="text-sm font-medium text-white" data-testid="text-pol-etd">
                    {formatDate(primaryContainer.pol_etd_at)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Ship className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-400">POL ATD</span>
                  </div>
                  <span className="text-sm font-medium text-white" data-testid="text-pol-atd">
                    {formatDate(primaryContainer.pol_atd_at)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-400">POD ETA</span>
                  </div>
                  <span className="text-sm font-medium text-white" data-testid="text-pod-eta">
                    {formatDate(primaryContainer.pod_eta_at)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Anchor className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-400">POD ATA</span>
                  </div>
                  <span className="text-sm font-medium text-white" data-testid="text-pod-ata">
                    {formatDate(primaryContainer.pod_ata_at)}
                  </span>
                </div>
                {primaryContainer.destination_eta_at && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Truck className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-400">Final Destination</span>
                    </div>
                    <span className="text-sm font-medium text-white" data-testid="text-destination-eta">
                      {formatDate(primaryContainer.destination_eta_at)}
                    </span>
                  </div>
                )}
              </div>
            </Card>

            {/* Events Display - Terminal49 Style */}
            <Card className="bg-white border-gray-200 shadow-sm">
              <CardContent className="p-0">
                {/* AllEvents component now includes its own tabs */}
                <AllEvents shipmentId={id || ''} />
              </CardContent>
            </Card>
            
            {/* Keep the existing tabs for backwards compatibility but hidden */}
            <div className="hidden">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="events">Events</TabsTrigger>
                  <TabsTrigger value="history">History</TabsTrigger>
                  <TabsTrigger value="cargo">Cargo</TabsTrigger>
                </TabsList>
                <TabsContent value="events" className="mt-4">
                  {/* Placeholder */}
                </TabsContent>
                
                <TabsContent value="history" className="mt-4">
                  <div className="space-y-3">
                    <h4 className="font-medium text-white">Container History</h4>
                    <div className="space-y-3">
                      {sortedEvents.filter((e: any) => 
                        e.event_type?.toLowerCase().includes('vessel') || 
                        e.event_type?.toLowerCase().includes('container')
                      ).map((event: any) => {
                        const eventDate = formatEventDate(event.timestamp);
                        return (
                          <div key={event.id} className="border-l-2 border-gray-600 pl-4 pb-3">
                            <div className="flex items-center space-x-2">
                              <span className="text-2xl">{getEventIcon(event.event_type)}</span>
                              <div className="flex-1">
                                <p className="font-medium text-sm text-white">
                                  {event.description || event.event_type}
                                </p>
                                <p className="text-xs text-gray-400">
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
                        <div className="text-center py-8 text-gray-400">
                          No container movement history available
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="cargo" className="mt-4">
                  <div className="space-y-3">
                    <h4 className="font-medium text-white">Cargo & Equipment</h4>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-gray-400">Shipping Line</p>
                        <p className="font-medium text-white">
                          {primaryContainer.shipping_line_name || 'N/A'}
                          {primaryContainer.shipping_line_scac && (
                            <span className="text-xs text-gray-400 ml-2">
                              ({primaryContainer.shipping_line_scac})
                            </span>
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400">Equipment Type</p>
                        <p className="font-medium text-white">{primaryContainer.equipment_type || '40HC'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400">Container Count</p>
                        <p className="font-medium text-white">{containers.length}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400">Shipment Number</p>
                        <p className="font-medium text-white">{primaryContainer.bol_number || 'N/A'}</p>
                      </div>
                      {primaryContainer.ref_numbers && (
                        <div>
                          <p className="text-sm text-gray-400">Reference Numbers</p>
                          <p className="font-medium text-white">{primaryContainer.ref_numbers}</p>
                        </div>
                      )}
                      {primaryContainer.destination_name && (
                        <div>
                          <p className="text-sm text-gray-400">Final Destination</p>
                          <p className="font-medium text-white">
                            {primaryContainer.destination_name}
                            {primaryContainer.destination_locode && (
                              <span className="text-xs text-gray-400 ml-2">
                                ({primaryContainer.destination_locode})
                              </span>
                            )}
                          </p>
                        </div>
                      )}
                      {primaryContainer.pod_terminal && (
                        <div>
                          <p className="text-sm text-gray-400">POD Terminal</p>
                          <p className="font-medium text-white">{primaryContainer.pod_terminal}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}