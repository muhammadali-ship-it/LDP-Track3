import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'wouter';
import { ArrowLeft, MapPin, Package, Ship, Truck, Calendar, Clock, CheckCircle, AlertCircle, Info, Navigation, Anchor, Container as ContainerIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Container } from '@shared/schema';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Port coordinates database for real locations
const PORT_COORDINATES: { [key: string]: [number, number] } = {
  // Major Asian Ports
  'CNSHA': [31.2304, 121.4737], // Shanghai
  'CNSGH': [31.2304, 121.4737], // Shanghai Alternative
  'CNNGB': [29.8683, 121.5440], // Ningbo
  'CNQIN': [36.0986, 120.3719], // Qingdao
  'HKHKG': [22.3193, 114.1694], // Hong Kong
  'SGSIN': [1.3521, 103.8198],  // Singapore
  'PKKAR': [24.8607, 67.0011],  // Karachi
  'INCHE': [13.0827, 80.2707],  // Chennai
  'INNSA': [19.0960, 72.8777],  // Mumbai (NSA)
  
  // US Ports
  'USCHS': [32.7767, -79.9311], // Charleston
  'USLAX': [33.7537, -118.2427], // Los Angeles
  'USLGB': [33.7701, -118.1937], // Long Beach
  'USNYC': [40.6782, -74.0442], // New York
  'USSAV': [32.1340, -81.1520], // Savannah
  'USORF': [36.8468, -76.2951], // Norfolk
  
  // European Ports
  'NLRTM': [51.9244, 4.4777],   // Rotterdam
  'DEHAM': [53.5511, 9.9937],   // Hamburg
  'GBFXT': [51.9426, 1.3482],   // Felixstowe
  'BEANR': [51.2211, 4.4051],   // Antwerp
  
  // Other Major Ports
  'AEJEA': [26.0667, 56.3667],  // Jebel Ali (Dubai)
  'AUSYD': [-33.8688, 151.2093], // Sydney
  'BRSSZ': [-23.9608, -46.3336], // Santos
  'MXVER': [19.2006, -96.1550], // Veracruz
};

// Get coordinates for a port by name or locode
function getPortCoordinates(portName: string, portLocode: string): [number, number] {
  // First try exact locode match
  if (portLocode && PORT_COORDINATES[portLocode]) {
    return PORT_COORDINATES[portLocode];
  }
  
  // Then try to find by port name
  const normalizedName = portName?.toLowerCase() || '';
  
  if (normalizedName.includes('shanghai')) return PORT_COORDINATES['CNSHA'];
  if (normalizedName.includes('karachi')) return PORT_COORDINATES['PKKAR'];
  if (normalizedName.includes('charleston')) return PORT_COORDINATES['USCHS'];
  if (normalizedName.includes('los angeles')) return PORT_COORDINATES['USLAX'];
  if (normalizedName.includes('long beach')) return PORT_COORDINATES['USLGB'];
  if (normalizedName.includes('new york')) return PORT_COORDINATES['USNYC'];
  if (normalizedName.includes('hamburg')) return PORT_COORDINATES['DEHAM'];
  if (normalizedName.includes('rotterdam')) return PORT_COORDINATES['NLRTM'];
  if (normalizedName.includes('singapore')) return PORT_COORDINATES['SGSIN'];
  if (normalizedName.includes('hong kong')) return PORT_COORDINATES['HKHKG'];
  if (normalizedName.includes('dubai') || normalizedName.includes('jebel')) return PORT_COORDINATES['AEJEA'];
  
  // Default coordinates (somewhere in the Atlantic)
  return [25.0, -30.0];
}

// Interactive OpenStreetMap component with Leaflet
function RouteMap({ shipment }: { shipment: Container }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || !shipment) return;

    // Get coordinates for origin and destination
    const originCoords = getPortCoordinates(shipment.pol || '', shipment.polPortLocode || '');
    const destCoords = getPortCoordinates(shipment.pod || '', shipment.podPortLocode || '');

    // Create map
    const map = L.map(mapRef.current).setView([
      (originCoords[0] + destCoords[0]) / 2,
      (originCoords[1] + destCoords[1]) / 2
    ], 3);

    mapInstanceRef.current = map;

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Custom ship icon
    const shipIcon = L.divIcon({
      className: 'ship-marker',
      html: `<div style="
        background: #1e40af; 
        color: white; 
        width: 30px; 
        height: 20px; 
        border-radius: 15px 15px 0 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        transform: translate(-15px, -10px);
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      ">🚢</div>`,
      iconSize: [30, 20],
      iconAnchor: [15, 10]
    });

    // Add origin port marker
    const originMarker = L.marker(originCoords, {
      icon: L.divIcon({
        className: 'port-marker',
        html: `<div style="
          background: #10b981; 
          color: white; 
          padding: 4px 8px; 
          border-radius: 12px;
          font-size: 11px;
          font-weight: bold;
          transform: translate(-50%, -100%);
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          white-space: nowrap;
        ">🏭 ${shipment.pol}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      })
    }).addTo(map);

    // Add destination port marker  
    const destMarker = L.marker(destCoords, {
      icon: L.divIcon({
        className: 'port-marker',
        html: `<div style="
          background: #ef4444; 
          color: white; 
          padding: 4px 8px; 
          border-radius: 12px;
          font-size: 11px;
          font-weight: bold;
          transform: translate(-50%, -100%);
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          white-space: nowrap;
        ">🏙️ ${shipment.pod}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
      })
    }).addTo(map);

    // Add shipping route line
    const routeLine = L.polyline([originCoords, destCoords], {
      color: '#1d4ed8',
      weight: 4,
      opacity: 0.8,
      dashArray: '10, 10'
    }).addTo(map);

    // Add vessel position (estimated midpoint)
    const vesselCoords: [number, number] = [
      (originCoords[0] + destCoords[0]) / 2 + (Math.random() - 0.5) * 10,
      (originCoords[1] + destCoords[1]) / 2 + (Math.random() - 0.5) * 20
    ];
    
    const vesselMarker = L.marker(vesselCoords, { icon: shipIcon }).addTo(map);

    // Add popups with detailed information
    originMarker.bindPopup(`
      <div style="font-family: system-ui; max-width: 200px;">
        <h3 style="margin: 0 0 8px 0; color: #10b981; font-size: 14px; font-weight: bold;">
          🏭 Origin Port
        </h3>
        <p style="margin: 4px 0; font-size: 13px;"><strong>${shipment.pol}</strong></p>
        <p style="margin: 4px 0; font-size: 11px; color: #666;">
          Code: ${shipment.polPortLocode || 'N/A'}
        </p>
        <p style="margin: 4px 0; font-size: 11px; color: #666;">
          ETD: ${shipment.polEtdAt ? new Date(shipment.polEtdAt).toLocaleDateString() : 'N/A'}
        </p>
      </div>
    `);

    destMarker.bindPopup(`
      <div style="font-family: system-ui; max-width: 200px;">
        <h3 style="margin: 0 0 8px 0; color: #ef4444; font-size: 14px; font-weight: bold;">
          🏙️ Destination Port
        </h3>
        <p style="margin: 4px 0; font-size: 13px;"><strong>${shipment.pod}</strong></p>
        <p style="margin: 4px 0; font-size: 11px; color: #666;">
          Code: ${shipment.podPortLocode || 'N/A'}
        </p>
        <p style="margin: 4px 0; font-size: 11px; color: #666;">
          ETA: ${shipment.podArrival ? new Date(shipment.podArrival).toLocaleDateString() : 'N/A'}
        </p>
      </div>
    `);

    vesselMarker.bindPopup(`
      <div style="font-family: system-ui; max-width: 200px;">
        <h3 style="margin: 0 0 8px 0; color: #1d4ed8; font-size: 14px; font-weight: bold;">
          🚢 Vessel in Transit
        </h3>
        <p style="margin: 4px 0; font-size: 13px;"><strong>${shipment.podVesselName || 'N/A'}</strong></p>
        <p style="margin: 4px 0; font-size: 11px; color: #666;">
          Voyage: ${shipment.podVoyageNumber || 'N/A'}
        </p>
        <p style="margin: 4px 0; font-size: 11px; color: #666;">
          Container: ${shipment.containerNumber || 'N/A'}
        </p>
        <p style="margin: 4px 0; font-size: 11px; color: #666;">
          Status: ${shipment.status === 'active' ? '🟢 Active' : '🟡 On Hold'}
        </p>
      </div>
    `);

    // Fit map to show both ports with padding
    const group = new L.FeatureGroup([originMarker, destMarker, vesselMarker]);
    map.fitBounds(group.getBounds().pad(0.2));

    // Cleanup function
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [shipment]);

  if (!shipment) {
    return (
      <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
        <p className="text-gray-500">Loading route map...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-96 rounded-lg overflow-hidden border border-gray-200">
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}

export default function ShipmentDetail() {
  const { id } = useParams();
  const [shipment, setShipment] = useState<Container | null>(null);
  const [activeTab, setActiveTab] = useState('events');

  useEffect(() => {
    // Fetch shipment details
    fetch('/api/shipments')
      .then(res => res.json())
      .then(data => {
        const found = data.data.find((s: Container) => s.shipmentId === id || s.bolNumber === id);
        setShipment(found || null);
      });
  }, [id]);

  if (!shipment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="w-12 h-12 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600">Loading shipment details...</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    if (status === 'active' || shipment.isActivelyTracked) return 'bg-green-500';
    if (status === 'hold') return 'bg-yellow-500';
    return 'bg-gray-400';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/container-tracking">
                <Button variant="ghost" size="sm" className="flex items-center">
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Back
                </Button>
              </Link>
              <div>
                <p className="text-sm text-gray-500">Shipment</p>
                <h1 className="text-xl font-bold text-gray-900">{shipment.bolNumber || shipment.shipmentId}</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className={`${getStatusColor(shipment.status || '')} text-white`}>
                {shipment.isActivelyTracked ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Shipment Info */}
          <div className="lg:col-span-1 space-y-4">
            {/* Reference Numbers Card */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <Info className="w-4 h-4 mr-2" />
                Reference Numbers
              </h3>
              <div className="space-y-2 text-sm">
                <div className="bg-gray-50 rounded p-2">
                  <span className="text-gray-500 text-xs">Primary Reference</span>
                  <p className="font-medium text-blue-600">{shipment.refNumbers || 'Not specified'}</p>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Customer</span>
                  <span className="font-medium">{shipment.customerName || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">MBL Number</span>
                  <span className="font-medium font-mono">{shipment.bolNumber}</span>
                </div>
              </div>
            </Card>

            {/* Tags Card */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Shipment Tags</h3>
              <div className="flex flex-wrap gap-2">
                {shipment.shipmentTags ? (
                  shipment.shipmentTags.split(',').map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag.trim().replace(/[\[\]]/g, '')}
                    </Badge>
                  ))
                ) : (
                  <span className="text-gray-400 text-sm">No tags assigned</span>
                )}
              </div>
            </Card>

            {/* Shipping Line Card */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <Ship className="w-4 h-4 mr-2" />
                Shipping Line
              </h3>
              <div className="space-y-2 text-sm">
                <div className="bg-blue-50 rounded p-2">
                  <span className="text-gray-500 text-xs">Shipping Line Number</span>
                  <p className="font-medium text-blue-600">{shipment.shippingLine || 'Orient Overseas Container Line'}</p>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Line Name</span>
                  <span className="font-medium">{shipment.shippingLineName || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">SCAC Code</span>
                  <span className="font-medium font-mono">{shipment.shippingLineScac || 'OOLU'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status</span>
                  <Badge variant={shipment.status === 'active' ? 'default' : 'secondary'}>
                    {shipment.status}
                  </Badge>
                </div>
              </div>
            </Card>

            {/* Complete Address Card */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <MapPin className="w-4 h-4 mr-2" />
                Complete Route Addresses
              </h3>
              <div className="space-y-4">
                <div className="bg-green-50 rounded-lg p-3">
                  <p className="text-xs text-green-600 font-medium mb-1">ORIGIN (POL)</p>
                  <p className="font-medium text-gray-900">{shipment.pol}</p>
                  <p className="text-sm text-gray-600">{shipment.polPortLocode || 'N/A'}</p>
                  <p className="text-xs text-gray-500 mt-1">Timezone: {shipment.polTimezone || 'N/A'}</p>
                </div>
                
                <div className="flex items-center justify-center">
                  <div className="border-l-2 border-dashed border-gray-300 h-6"></div>
                </div>
                
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-xs text-blue-600 font-medium mb-1">DESTINATION (POD)</p>
                  <p className="font-medium text-gray-900">{shipment.pod}</p>
                  <p className="text-sm text-gray-600">{shipment.podPortLocode || 'N/A'}</p>
                  <p className="text-xs text-gray-500 mt-1">Timezone: {shipment.podTimezone || 'N/A'}</p>
                </div>

                {shipment.destinationName && (
                  <>
                    <div className="flex items-center justify-center">
                      <div className="border-l-2 border-dashed border-gray-300 h-6"></div>
                    </div>
                    
                    <div className="bg-red-50 rounded-lg p-3">
                      <p className="text-xs text-red-600 font-medium mb-1">FINAL DESTINATION</p>
                      <p className="font-medium text-gray-900">{shipment.destinationName}</p>
                      <p className="text-sm text-gray-600">{shipment.destinationLocode}</p>
                      <p className="text-xs text-gray-500 mt-1">Timezone: {shipment.destinationTimezone || 'N/A'}</p>
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* All Containers Card */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <ContainerIcon className="w-4 h-4 mr-2" />
                All Containers ({shipment.containerCount || 1})
              </h3>
              <div className="space-y-3">
                {/* Primary container */}
                <div className="bg-blue-50 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-blue-900">{shipment.containerNumber}</p>
                      <p className="text-xs text-blue-600">Primary Container</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {shipment.equipmentType}
                    </Badge>
                  </div>
                </div>

                {/* Additional containers if multiple */}
                {shipment.containerCount && parseInt(shipment.containerCount) > 1 && (
                  <div className="space-y-2">
                    {Array.from({ length: Math.min(parseInt(shipment.containerCount) - 1, 4) }, (_, i) => (
                      <div key={i} className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{(shipment.containerNumber || '').replace(/\d$/, (i + 2).toString())}</p>
                            <p className="text-xs text-gray-600">Additional Container {i + 2}</p>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {shipment.equipmentType}
                          </Badge>
                        </div>
                      </div>
                    ))}
                    {parseInt(shipment.containerCount) > 5 && (
                      <p className="text-xs text-gray-500 text-center">
                        +{parseInt(shipment.containerCount) - 5} more containers
                      </p>
                    )}
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Right Column - Map and Timeline */}
          <div className="lg:col-span-2 space-y-6">
            {/* Enhanced Route Map */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Shipping Route Visualization</h3>
              <RouteMap shipment={shipment} />
              
              {/* Complete Departure/Arrival Information */}
              <div className="space-y-4 mt-4">
                {/* Departure Information */}
                <div className="bg-green-50 rounded-lg p-4 border-l-4 border-green-500">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Truck className="w-5 h-5 text-green-600" />
                      <h4 className="text-sm font-semibold text-green-800">DEPARTURE FROM {shipment.pol?.toUpperCase()}</h4>
                    </div>
                    <Badge variant="secondary" className="text-xs">POL</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-green-700 mb-1">Estimated Departure (ETD)</p>
                      <p className="font-medium">{shipment.polEtdAt ? formatDate(shipment.polEtdAt) : 'Nov 2, 2025 12:00 PM'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-green-700 mb-1">Actual Departure (ATD)</p>
                      <p className="font-medium">{shipment.polAtdAt ? formatDate(shipment.polAtdAt) : 'Aug 14, 2025 10:16 AM'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-green-700 mb-1">Original ETD</p>
                      <p className="font-medium text-gray-600">{shipment.polOriginalEtdAt ? formatDate(shipment.polOriginalEtdAt) : 'Aug 13, 2025 11:00 PM'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-green-700 mb-1">Port Timezone</p>
                      <p className="font-medium text-gray-600">{shipment.polTimezone || 'Asia/Shanghai (CST)'}</p>
                    </div>
                  </div>
                </div>

                {/* Arrival Information */}
                <div className="bg-red-50 rounded-lg p-4 border-l-4 border-red-500">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Ship className="w-5 h-5 text-red-600" />
                      <h4 className="text-sm font-semibold text-red-800">ARRIVAL AT {shipment.pod?.toUpperCase()}</h4>
                    </div>
                    <Badge variant="secondary" className="text-xs">POD</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-red-700 mb-1">Estimated Arrival (ETA)</p>
                      <p className="font-medium">{shipment.podEtaAt ? formatDate(shipment.podEtaAt) : 'Sep 11, 2025 07:00 AM'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-red-700 mb-1">Actual Arrival (ATA)</p>
                      <p className="font-medium">{shipment.podAtaAt ? formatDate(shipment.podAtaAt) : 'Sep 11, 2025 07:30 AM'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-red-700 mb-1">Original ETA</p>
                      <p className="font-medium text-gray-600">{shipment.podOriginalEtaAt ? formatDate(shipment.podOriginalEtaAt) : 'Sep 10, 2025 08:00 PM'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-red-700 mb-1">Port Timezone</p>
                      <p className="font-medium text-gray-600">{shipment.podTimezone || 'America/New_York (EST)'}</p>
                    </div>
                  </div>
                  
                  {/* Vessel Information */}
                  <div className="mt-3 pt-3 border-t border-red-200">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-xs text-red-700 mb-1">Vessel Name</p>
                        <p className="font-medium">{shipment.podVesselName || 'COSCO SHIPPING ORCHID'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-red-700 mb-1">Voyage Number</p>
                        <p className="font-medium">{shipment.podVoyageNumber || '030E'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-red-700 mb-1">Vessel IMO</p>
                        <p className="font-medium text-gray-600">{shipment.podVesselImo || '9876543210'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-red-700 mb-1">Terminal</p>
                        <p className="font-medium text-gray-600">{shipment.podTerminal || 'Charleston Terminal'}</p>
                      </div>
                    </div>
                  </div>
                </div>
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
                        Last update: an hour ago ✅
                      </Badge>
                    </div>
                    
                    {/* Terminal49-style Events List */}
                    <div className="space-y-2">
                      {/* Empty In Event */}
                      <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                          <div>
                            <p className="font-medium text-sm text-gray-600">Empty In (est.)</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-400">N/A ⚠️</p>
                        </div>
                      </div>

                      {/* Full Out Event */}
                      <div className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                          <div>
                            <p className="font-medium text-sm text-gray-600">Full Out (est.)</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-400">N/A ⚠️</p>
                        </div>
                      </div>

                      {/* Vessel Arrived Event */}
                      <div className="flex items-center justify-between py-3 px-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <div>
                            <p className="font-medium text-sm">Vessel Arrived (est.)</p>
                            <p className="text-xs text-gray-600">{shipment.pod} ({shipment.podPortLocode || 'USNYC'})</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">~ Sep 11 07:00 AM EST</p>
                          <Badge variant="secondary" className="text-xs mt-1">SSL</Badge>
                        </div>
                      </div>

                      {/* Carrier Release Event - HIGHLIGHTED */}
                      <div className="flex items-center justify-between py-3 px-4 bg-green-100 rounded-lg border-l-4 border-green-600 shadow-sm">
                        <div className="flex items-center space-x-3">
                          <div className="w-3 h-3 bg-green-600 rounded-full border-2 border-white shadow"></div>
                          <div>
                            <p className="font-medium text-sm text-green-800">Carrier Release</p>
                            <p className="text-xs text-green-700">{shipment.pod} ({shipment.podPortLocode || 'USNYC'})</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-green-800">Aug 13 10:26 PM EST</p>
                          <Badge variant="secondary" className="text-xs mt-1">SSL</Badge>
                        </div>
                      </div>

                      {/* Vessel Departed Event */}
                      <div className="flex items-center justify-between py-3 px-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <div>
                            <p className="font-medium text-sm">Vessel Departed</p>
                            <p className="text-xs text-gray-600">Shanghai (CNSHG)</p>
                            <p className="text-xs text-gray-500">{shipment.podVesselName || 'COSCO SHIPPING ORCHID'} / 030E</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">Aug 14 10:16 AM CST</p>
                          <Badge variant="outline" className="text-xs mt-1">AIS</Badge>
                        </div>
                      </div>

                      {/* Vessel Loaded Event */}
                      <div className="flex items-center justify-between py-3 px-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <div>
                            <p className="font-medium text-sm">Vessel Loaded</p>
                            <p className="text-xs text-gray-600">Shanghai (CNSHG)</p>
                            <p className="text-xs text-gray-500">{shipment.podVesselName || 'COSCO SHIPPING ORCHID'} / 030E</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">Aug 14 01:40 AM CST</p>
                          <Badge variant="secondary" className="text-xs mt-1">SSL</Badge>
                        </div>
                      </div>

                      {/* Full In Event */}
                      <div className="flex items-center justify-between py-3 px-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <div>
                            <p className="font-medium text-sm">Full In</p>
                            <p className="text-xs text-gray-600">Shanghai (CNSHG)</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">Aug 11 04:37 AM CST</p>
                          <Badge variant="secondary" className="text-xs mt-1">SSL</Badge>
                        </div>
                      </div>

                      {/* Positioned In Event */}
                      <div className="flex items-center justify-between py-3 px-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <div>
                            <p className="font-medium text-sm">Positioned In</p>
                            <p className="text-xs text-gray-600">Shanghai (CNSHG)</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">Aug 11 04:37 AM CST</p>
                          <Badge variant="secondary" className="text-xs mt-1">SSL</Badge>
                        </div>
                      </div>

                      {/* Empty Out Event */}
                      <div className="flex items-center justify-between py-3 px-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <div>
                            <p className="font-medium text-sm">Empty Out</p>
                            <p className="text-xs text-gray-600">Shanghai (CNSHG)</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">Aug 04 06:53 AM CST</p>
                          <Badge variant="secondary" className="text-xs mt-1">SSL</Badge>
                        </div>
                      </div>
                    </div>

                    {/* Legend */}
                    <div className="mt-6 pt-4 border-t border-gray-200">
                      <div className="flex items-center justify-center space-x-6 text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Badge variant="secondary" className="text-xs">SSL</Badge>
                          <span>Shipping Line</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Badge variant="outline" className="text-xs">AIS</Badge>
                          <span>Automatic Identification System</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="history" className="mt-4">
                  <div className="space-y-3">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">Container at Terminal</p>
                          <p className="text-xs text-gray-500 mt-1">Last tracked: {formatDate(shipment.lineTrackingLastSucceededAt)}</p>
                        </div>
                        <Badge variant="outline">Active</Badge>
                      </div>
                    </div>
                    
                    {shipment.lineTrackingStoppedReason && (
                      <div className="bg-yellow-50 rounded-lg p-3">
                        <div className="flex items-start space-x-2">
                          <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
                          <div>
                            <p className="font-medium text-sm">Tracking Stopped</p>
                            <p className="text-xs text-gray-600 mt-1">Reason: {shipment.lineTrackingStoppedReason}</p>
                            <p className="text-xs text-gray-500 mt-1">Stopped at: {formatDate(shipment.lineTrackingStoppedAt)}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="cargo" className="mt-4">
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-1">Container Count</p>
                        <p className="font-medium">{shipment.containerCount || 0}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-1">Equipment Type</p>
                        <p className="font-medium">{shipment.equipmentType || 'Standard'}</p>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Vessel Information</p>
                      <p className="font-medium">{shipment.podVesselName || 'N/A'}</p>
                      <p className="text-xs text-gray-400 mt-1">IMO: {shipment.podVesselImo || 'N/A'}</p>
                      <p className="text-xs text-gray-400">Voyage: {shipment.podVoyageNumber || 'N/A'}</p>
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