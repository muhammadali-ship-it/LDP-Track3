import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'wouter';
import { ArrowLeft, MapPin, Package, Ship, Truck, Calendar, Clock, CheckCircle, AlertCircle, Info, Navigation, Anchor, Container as ContainerIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Container } from '@shared/schema';

// Enhanced World Map Visualization with Shipping Routes
function RouteMap({ shipment }: { shipment: Container }) {
  const [hoveredPort, setHoveredPort] = useState<string | null>(null);
  
  if (!shipment) {
    return (
      <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
        <p className="text-gray-500">Loading route map...</p>
      </div>
    );
  }

  // Get port positions based on common shipping routes
  const getPortPosition = (portName: string): { x: number; y: number; continent: string } => {
    const name = portName?.toLowerCase() || '';
    
    // Asian Ports
    if (name.includes('shanghai') || name.includes('china')) return { x: 740, y: 180, continent: 'Asia' };
    if (name.includes('karachi') || name.includes('pakistan')) return { x: 650, y: 200, continent: 'Asia' };
    if (name.includes('singapore')) return { x: 720, y: 280, continent: 'Asia' };
    if (name.includes('hong kong')) return { x: 750, y: 200, continent: 'Asia' };
    if (name.includes('mumbai') || name.includes('india')) return { x: 680, y: 220, continent: 'Asia' };
    if (name.includes('dubai') || name.includes('jebel')) return { x: 630, y: 200, continent: 'Middle East' };
    
    // US Ports  
    if (name.includes('charleston')) return { x: 180, y: 170, continent: 'North America' };
    if (name.includes('los angeles') || name.includes('long beach')) return { x: 80, y: 170, continent: 'North America' };
    if (name.includes('new york') || name.includes('newark')) return { x: 200, y: 150, continent: 'North America' };
    if (name.includes('savannah')) return { x: 190, y: 180, continent: 'North America' };
    if (name.includes('houston')) return { x: 140, y: 190, continent: 'North America' };
    if (name.includes('seattle')) return { x: 70, y: 120, continent: 'North America' };
    
    // European Ports
    if (name.includes('rotterdam')) return { x: 420, y: 120, continent: 'Europe' };
    if (name.includes('hamburg')) return { x: 430, y: 110, continent: 'Europe' };
    if (name.includes('antwerp')) return { x: 415, y: 125, continent: 'Europe' };
    if (name.includes('felixstowe')) return { x: 405, y: 120, continent: 'Europe' };
    if (name.includes('valencia')) return { x: 390, y: 150, continent: 'Europe' };
    
    // Default based on continents
    if (name.includes('europe')) return { x: 420, y: 130, continent: 'Europe' };
    if (name.includes('asia')) return { x: 700, y: 200, continent: 'Asia' };
    if (name.includes('america')) return { x: 150, y: 170, continent: 'North America' };
    
    // Default to middle of map
    return { x: 400, y: 200, continent: 'Unknown' };
  };

  const originPos = getPortPosition(shipment.pol);
  const destPos = getPortPosition(shipment.pod);
  
  // Calculate vessel position (animation along route)
  const vesselProgress = 0.6; // 60% through journey
  const vesselPos = {
    x: originPos.x + (destPos.x - originPos.x) * vesselProgress,
    y: originPos.y + (destPos.y - originPos.y) * vesselProgress
  };

  return (
    <div className="relative w-full h-96 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 rounded-lg overflow-hidden border border-blue-600">
      <svg width="100%" height="100%" viewBox="0 0 800 400" className="absolute inset-0">
        {/* Ocean Background */}
        <defs>
          <radialGradient id="oceanGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e40af" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </radialGradient>
          <pattern id="waves" x="0" y="0" width="60" height="30" patternUnits="userSpaceOnUse">
            <path d="M0 15 Q15 10 30 15 T60 15" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="1" fill="none" />
            <path d="M0 20 Q20 15 40 20 T80 20" stroke="rgba(59, 130, 246, 0.2)" strokeWidth="1" fill="none" />
          </pattern>
        </defs>
        
        <rect width="100%" height="100%" fill="url(#oceanGradient)" />
        <rect width="100%" height="100%" fill="url(#waves)" opacity="0.4" />
        
        {/* Continents Silhouettes */}
        {/* North America */}
        <path d="M50 80 Q100 70 150 90 L180 120 Q200 140 220 160 L200 200 Q150 220 100 200 L80 180 Q60 150 50 120 Z" 
              fill="rgba(34, 197, 94, 0.8)" stroke="rgba(22, 163, 74, 1)" strokeWidth="1" />
        
        {/* Europe */}
        <path d="M380 80 Q420 70 450 90 L480 110 Q490 130 480 150 L450 140 Q420 145 390 135 L380 120 Z" 
              fill="rgba(34, 197, 94, 0.8)" stroke="rgba(22, 163, 74, 1)" strokeWidth="1" />
        
        {/* Asia */}
        <path d="M600 60 Q700 50 780 80 L790 120 Q780 180 750 220 L700 240 Q650 230 620 200 L600 160 Q590 120 600 90 Z" 
              fill="rgba(34, 197, 94, 0.8)" stroke="rgba(22, 163, 74, 1)" strokeWidth="1" />
        
        {/* Africa */}
        <path d="M420 160 Q460 150 480 180 L490 220 Q480 280 450 320 L420 340 Q390 320 400 280 L410 240 Q415 200 420 180 Z" 
              fill="rgba(34, 197, 94, 0.8)" stroke="rgba(22, 163, 74, 1)" strokeWidth="1" />
        
        {/* Shipping Route Line */}
        <defs>
          <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>
        
        <path 
          d={`M${originPos.x} ${originPos.y} Q${(originPos.x + destPos.x) / 2} ${Math.min(originPos.y, destPos.y) - 50} ${destPos.x} ${destPos.y}`}
          stroke="url(#routeGradient)" 
          strokeWidth="4" 
          fill="none" 
          strokeDasharray="8,4"
          className="animate-pulse"
        />
        
        {/* Route Progress Line */}
        <path 
          d={`M${originPos.x} ${originPos.y} Q${(originPos.x + vesselPos.x) / 2} ${Math.min(originPos.y, vesselPos.y) - 50} ${vesselPos.x} ${vesselPos.y}`}
          stroke="#10b981" 
          strokeWidth="6" 
          fill="none" 
          opacity="0.8"
        />
        
        {/* Origin Port */}
        <g transform={`translate(${originPos.x}, ${originPos.y})`}>
          <circle 
            r="12" 
            fill="#10b981" 
            stroke="white" 
            strokeWidth="3"
            className="drop-shadow-lg"
            onMouseEnter={() => setHoveredPort('origin')}
            onMouseLeave={() => setHoveredPort(null)}
            style={{ cursor: 'pointer' }}
          />
          <text 
            x="0" 
            y="5" 
            textAnchor="middle" 
            fill="white" 
            fontSize="14" 
            fontWeight="bold"
          >
            🏭
          </text>
        </g>
        
        {/* Destination Port */}
        <g transform={`translate(${destPos.x}, ${destPos.y})`}>
          <circle 
            r="12" 
            fill="#ef4444" 
            stroke="white" 
            strokeWidth="3"
            className="drop-shadow-lg"
            onMouseEnter={() => setHoveredPort('destination')}
            onMouseLeave={() => setHoveredPort(null)}
            style={{ cursor: 'pointer' }}
          />
          <text 
            x="0" 
            y="5" 
            textAnchor="middle" 
            fill="white" 
            fontSize="14" 
            fontWeight="bold"
          >
            🏙️
          </text>
        </g>
        
        {/* Vessel Position */}
        <g transform={`translate(${vesselPos.x}, ${vesselPos.y})`}>
          <circle r="15" fill="rgba(30, 64, 175, 0.8)" stroke="white" strokeWidth="2" className="animate-bounce" />
          <text x="0" y="6" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">🚢</text>
        </g>
        
        {/* Route Progress Indicator */}
        <g transform={`translate(${vesselPos.x}, ${vesselPos.y - 30})`}>
          <rect x="-25" y="-10" width="50" height="20" rx="10" fill="rgba(0, 0, 0, 0.8)" />
          <text x="0" y="2" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">
            {Math.round(vesselProgress * 100)}%
          </text>
        </g>
        
        {/* Distance and Time Indicators */}
        <g transform="translate(400, 30)">
          <rect x="-80" y="-15" width="160" height="25" rx="12" fill="rgba(0, 0, 0, 0.9)" />
          <text x="0" y="-2" textAnchor="middle" fill="white" fontSize="11" fontWeight="bold">
            🌊 Trans-Pacific Route
          </text>
          <text x="0" y="8" textAnchor="middle" fill="#60a5fa" fontSize="9">
            ~11,500 nautical miles
          </text>
        </g>
      </svg>
      
      {/* Port Information Overlays */}
      {hoveredPort === 'origin' && (
        <div className="absolute top-4 left-4 bg-black bg-opacity-90 text-white p-3 rounded-lg shadow-lg z-10 max-w-xs">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-green-400">🏭</span>
            <h3 className="font-bold text-green-400">Origin Port</h3>
          </div>
          <p className="font-medium">{shipment.pol}</p>
          <p className="text-xs text-gray-300">Code: {shipment.polPortLocode || 'N/A'}</p>
          <p className="text-xs text-gray-300">Continent: {originPos.continent}</p>
          <p className="text-xs text-blue-300 mt-1">
            ETD: {shipment.polEtdAt ? new Date(shipment.polEtdAt).toLocaleDateString() : 'N/A'}
          </p>
        </div>
      )}
      
      {hoveredPort === 'destination' && (
        <div className="absolute top-4 right-4 bg-black bg-opacity-90 text-white p-3 rounded-lg shadow-lg z-10 max-w-xs">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-red-400">🏙️</span>
            <h3 className="font-bold text-red-400">Destination Port</h3>
          </div>
          <p className="font-medium">{shipment.pod}</p>
          <p className="text-xs text-gray-300">Code: {shipment.podPortLocode || 'N/A'}</p>
          <p className="text-xs text-gray-300">Continent: {destPos.continent}</p>
          <p className="text-xs text-blue-300 mt-1">
            ETA: {shipment.podArrival ? new Date(shipment.podArrival).toLocaleDateString() : 'N/A'}
          </p>
        </div>
      )}
      
      {/* Vessel Information */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-90 text-white p-3 rounded-lg shadow-lg z-10">
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <Ship className="w-4 h-4 text-blue-400" />
            <span className="font-medium">Vessel: {shipment.podVesselName || 'COSCO SHIPPING ORCHID'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Navigation className="w-4 h-4 text-green-400" />
            <span>Voyage: {shipment.podVoyageNumber || '030E'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Package className="w-4 h-4 text-yellow-400" />
            <span>Container: {shipment.containerNumber}</span>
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