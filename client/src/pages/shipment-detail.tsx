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
  'shanghai': [31.2304, 121.4737],
  'karachi': [24.8607, 67.0011],
  'singapore': [1.3521, 103.8198],
  'hong kong': [22.3193, 114.1694],
  'mumbai': [19.0960, 72.8777],
  'dubai': [25.2697, 55.3094],
  'qingdao': [36.0986, 120.3719],
  
  // US Ports
  'charleston': [32.7767, -79.9311],
  'los angeles': [33.7537, -118.2427],
  'long beach': [33.7701, -118.1937],
  'new york': [40.6782, -74.0442],
  'savannah': [32.1340, -81.1520],
  'houston': [29.7604, -95.3698],
  'seattle': [47.6097, -122.3331],
  
  // European Ports
  'rotterdam': [51.9244, 4.4777],
  'hamburg': [53.5511, 9.9937],
  'antwerp': [51.2211, 4.4051],
  'felixstowe': [51.9426, 1.3482],
  'valencia': [39.4699, -0.3763],
};

// Get coordinates for a port by name
function getPortCoordinates(portName: string): [number, number] {
  const normalizedName = portName?.toLowerCase() || '';
  
  for (const [port, coords] of Object.entries(PORT_COORDINATES)) {
    if (normalizedName.includes(port)) {
      return coords;
    }
  }
  
  // Default to middle of Atlantic if port not found
  return [25.0, -30.0];
}

// Interactive Leaflet Map Component
function RouteMap({ shipment }: { shipment: Container }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || !shipment) return;

    // Get coordinates for origin and destination
    const originCoords = getPortCoordinates(shipment.pol || '');
    const destCoords = getPortCoordinates(shipment.pod || '');

    // Create map with better styling
    const map = L.map(mapRef.current, {
      center: [(originCoords[0] + destCoords[0]) / 2, (originCoords[1] + destCoords[1]) / 2],
      zoom: 3,
      zoomControl: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      dragging: true
    });

    mapInstanceRef.current = map;

    // Add beautiful map tiles (CartoDB Positron - clean and professional)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap contributors © CARTO',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    // Custom icons
    const originIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
        transform: translate(-16px, -16px);
      ">🏭</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    const destIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="
        background: linear-gradient(135deg, #ef4444, #dc2626);
        color: white;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
        transform: translate(-16px, -16px);
      ">🏙️</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    const vesselIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="
        background: linear-gradient(135deg, #3b82f6, #1d4ed8);
        color: white;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        border: 3px solid white;
        box-shadow: 0 4px 16px rgba(59, 130, 246, 0.5);
        transform: translate(-18px, -18px);
        animation: pulse 2s infinite;
      ">🚢</div>
      <style>
        @keyframes pulse {
          0%, 100% { transform: translate(-18px, -18px) scale(1); }
          50% { transform: translate(-18px, -18px) scale(1.1); }
        }
      </style>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });

    // Add markers
    const originMarker = L.marker(originCoords, { icon: originIcon }).addTo(map);
    const destMarker = L.marker(destCoords, { icon: destIcon }).addTo(map);

    // Calculate vessel position (65% of the way)
    const vesselProgress = 0.65;
    const vesselCoords: [number, number] = [
      originCoords[0] + (destCoords[0] - originCoords[0]) * vesselProgress,
      originCoords[1] + (destCoords[1] - originCoords[1]) * vesselProgress
    ];
    const vesselMarker = L.marker(vesselCoords, { icon: vesselIcon }).addTo(map);

    // Add shipping route polyline
    const routeLine = L.polyline([originCoords, destCoords], {
      color: '#3b82f6',
      weight: 4,
      opacity: 0.8,
      dashArray: '10, 10'
    }).addTo(map);

    // Add completed route (green)
    const completedRoute = L.polyline([originCoords, vesselCoords], {
      color: '#10b981',
      weight: 6,
      opacity: 0.9
    }).addTo(map);

    // Add popups with rich information
    originMarker.bindPopup(`
      <div style="font-family: system-ui; min-width: 200px;">
        <div style="background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 8px; margin: -8px -8px 8px -8px; border-radius: 4px;">
          <h3 style="margin: 0; font-size: 16px; display: flex; align-items: center;">
            🏭 Origin Port
          </h3>
        </div>
        <div style="padding: 4px 0;">
          <p style="margin: 4px 0; font-size: 14px; font-weight: bold;">${shipment.pol}</p>
          <p style="margin: 4px 0; font-size: 12px; color: #666;">
            <strong>Code:</strong> ${shipment.polPortLocode || 'N/A'}
          </p>
          <p style="margin: 4px 0; font-size: 12px; color: #666;">
            <strong>ETD:</strong> ${shipment.polEtdAt ? new Date(shipment.polEtdAt).toLocaleDateString() : 'N/A'}
          </p>
        </div>
      </div>
    `);

    destMarker.bindPopup(`
      <div style="font-family: system-ui; min-width: 200px;">
        <div style="background: linear-gradient(135deg, #ef4444, #dc2626); color: white; padding: 8px; margin: -8px -8px 8px -8px; border-radius: 4px;">
          <h3 style="margin: 0; font-size: 16px; display: flex; align-items: center;">
            🏙️ Destination Port
          </h3>
        </div>
        <div style="padding: 4px 0;">
          <p style="margin: 4px 0; font-size: 14px; font-weight: bold;">${shipment.pod}</p>
          <p style="margin: 4px 0; font-size: 12px; color: #666;">
            <strong>Code:</strong> ${shipment.podPortLocode || 'N/A'}
          </p>
          <p style="margin: 4px 0; font-size: 12px; color: #666;">
            <strong>ETA:</strong> ${shipment.podArrival ? new Date(shipment.podArrival).toLocaleDateString() : 'N/A'}
          </p>
        </div>
      </div>
    `);

    vesselMarker.bindPopup(`
      <div style="font-family: system-ui; min-width: 220px;">
        <div style="background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 8px; margin: -8px -8px 8px -8px; border-radius: 4px;">
          <h3 style="margin: 0; font-size: 16px; display: flex; align-items: center;">
            🚢 Vessel in Transit
          </h3>
        </div>
        <div style="padding: 4px 0;">
          <p style="margin: 4px 0; font-size: 14px; font-weight: bold;">${shipment.podVesselName || 'COSCO SHIPPING ORCHID'}</p>
          <p style="margin: 4px 0; font-size: 12px; color: #666;">
            <strong>Voyage:</strong> ${shipment.podVoyageNumber || '030E'}
          </p>
          <p style="margin: 4px 0; font-size: 12px; color: #666;">
            <strong>Container:</strong> ${shipment.containerNumber || 'N/A'}
          </p>
          <p style="margin: 4px 0; font-size: 12px; color: #666;">
            <strong>Progress:</strong> 65% Complete
          </p>
          <div style="background: #f3f4f6; border-radius: 4px; padding: 4px; margin-top: 8px;">
            <div style="background: linear-gradient(90deg, #10b981, #3b82f6); height: 4px; border-radius: 2px; width: 65%;"></div>
          </div>
        </div>
      </div>
    `);

    // Fit map to show all markers with padding
    const group = new L.FeatureGroup([originMarker, destMarker, vesselMarker]);
    map.fitBounds(group.getBounds().pad(0.1));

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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-96 rounded-lg overflow-hidden border border-gray-200 shadow-lg">
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
      
      {/* Live Status Overlay */}
      <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 shadow-lg">
        <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
        <span>Live Tracking</span>
      </div>
      
      {/* Progress Info */}
      <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-white/50">
        <div className="text-xs text-gray-600 mb-1">Journey Progress</div>
        <div className="flex items-center space-x-2">
          <div className="w-16 bg-gray-200 rounded-full h-2">
            <div className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full" style={{ width: '65%' }}></div>
          </div>
          <span className="text-sm font-medium text-blue-600">65%</span>
        </div>
      </div>
      
      {/* Route Info */}
      <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-white/50">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <Ship className="w-4 h-4 text-blue-600" />
            <span className="font-medium">{shipment.podVesselName || 'COSCO SHIPPING ORCHID'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Package className="w-4 h-4 text-green-600" />
            <span>{shipment.containerNumber || 'N/A'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Navigation className="w-4 h-4 text-gray-600" />
            <span>Voyage {shipment.podVoyageNumber || '030E'}</span>
          </div>
        </div>
      </div>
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
                <div className="flex justify-between">
                  <span className="text-gray-500">Line</span>
                  <span className="font-medium">{shipment.shippingLineName || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">SCAC</span>
                  <span className="font-medium">{shipment.shippingLineScac || 'N/A'}</span>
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
                            <p className="font-medium text-gray-900">{shipment.containerNumber.replace(/\d$/, (i + 2).toString())}</p>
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
              
              {/* Enhanced ETA/ETD Info below map */}
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="bg-green-50 rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-1">
                    <Truck className="w-4 h-4 text-green-600" />
                    <p className="text-xs text-green-600 font-medium">DEPARTURE</p>
                  </div>
                  <p className="font-medium text-sm">{formatDate(shipment.polEtdAt)}</p>
                  <p className="text-xs text-gray-500">ETD: {formatDate(shipment.polOriginalEtdAt)}</p>
                </div>
                <div className="bg-red-50 rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-1">
                    <Ship className="w-4 h-4 text-red-600" />
                    <p className="text-xs text-red-600 font-medium">ARRIVAL</p>
                  </div>
                  <p className="font-medium text-sm">{formatDate(shipment.podEtaAt)}</p>
                  <p className="text-xs text-gray-500">Original ETA: {formatDate(shipment.podOriginalEtaAt)}</p>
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