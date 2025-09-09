import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'wouter';
import { ArrowLeft, MapPin, Package, Ship, Truck, Calendar, Clock, CheckCircle, AlertCircle, Info, Navigation, Anchor, Container as ContainerIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Container } from '@shared/schema';

// Enhanced map component with route details
function RouteMap({ shipment }: { shipment: Container }) {
  if (!shipment) {
    return (
      <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
        <p className="text-gray-500">Loading route map...</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-96 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg overflow-hidden border">
      {/* Map background with shipping route visualization */}
      <div className="absolute inset-0">
        <svg className="w-full h-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet">
          {/* Ocean background */}
          <defs>
            <pattern id="waves" x="0" y="0" width="40" height="20" patternUnits="userSpaceOnUse">
              <path d="M0 10 Q10 5 20 10 T40 10" stroke="#3b82f6" strokeWidth="0.5" fill="none" opacity="0.3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#waves)" />
          
          {/* Shipping route line */}
          <path 
            d="M60 200 Q200 100 340 180" 
            stroke="#1d4ed8" 
            strokeWidth="3" 
            fill="none" 
            strokeDasharray="5,5"
            className="animate-pulse"
          />
          
          {/* Origin port */}
          <circle cx="60" cy="200" r="8" fill="#10b981" stroke="white" strokeWidth="2" />
          <text x="60" y="220" textAnchor="middle" className="text-xs font-medium fill-green-700">
            POL
          </text>
          
          {/* Destination port */}
          <circle cx="340" cy="180" r="8" fill="#ef4444" stroke="white" strokeWidth="2" />
          <text x="340" y="200" textAnchor="middle" className="text-xs font-medium fill-red-700">
            POD
          </text>
          
          {/* Ship icon on route */}
          <g transform="translate(200,100)">
            <path d="M-8,-3 L8,-3 L10,0 L8,3 L-8,3 Z" fill="#1f2937" />
            <path d="M-2,-3 L-2,-8 L2,-8 L2,-3" fill="#374151" />
          </g>
        </svg>
      </div>
      
      {/* Port information overlays */}
      <div className="absolute top-4 left-4 bg-white rounded-lg shadow-md p-3 max-w-xs">
        <div className="flex items-center space-x-2 text-sm">
          <Anchor className="w-4 h-4 text-green-600" />
          <div>
            <p className="font-medium text-green-800">Origin Port</p>
            <p className="text-gray-700">{shipment.pol || 'N/A'}</p>
            <p className="text-xs text-gray-500">{shipment.polPortLocode || 'N/A'}</p>
          </div>
        </div>
      </div>
      
      <div className="absolute top-4 right-4 bg-white rounded-lg shadow-md p-3 max-w-xs">
        <div className="flex items-center space-x-2 text-sm">
          <Anchor className="w-4 h-4 text-red-600" />
          <div>
            <p className="font-medium text-red-800">Destination Port</p>
            <p className="text-gray-700">{shipment.pod || 'N/A'}</p>
            <p className="text-xs text-gray-500">{shipment.podPortLocode || 'N/A'}</p>
          </div>
        </div>
      </div>
      
      {/* Route progress indicator */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-md p-3">
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <Ship className="w-4 h-4 text-blue-600" />
            <span className="font-medium">Vessel: {shipment.podVesselName || 'N/A'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Navigation className="w-4 h-4 text-gray-600" />
            <span>Voyage: {shipment.podVoyageNumber || 'N/A'}</span>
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
                    <h4 className="font-medium text-gray-900 mb-4">Complete Shipment Timeline</h4>
                    
                    {/* Comprehensive Timeline Events */}
                    <div className="relative">
                      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                      
                      {/* Shipment Created */}
                      <div className="relative flex items-start mb-6">
                        <div className="absolute left-4 w-3 h-3 bg-blue-500 rounded-full -translate-x-1/2 border-2 border-white"></div>
                        <div className="ml-10">
                          <p className="font-medium text-sm">Shipment Created</p>
                          <p className="text-xs text-gray-500">{formatDate(shipment.createdAt)}</p>
                          <p className="text-xs text-gray-400 mt-1">Initial shipment booking completed</p>
                        </div>
                      </div>

                      {/* Full In / Container Received */}
                      <div className="relative flex items-start mb-6">
                        <div className="absolute left-4 w-3 h-3 bg-green-500 rounded-full -translate-x-1/2 border-2 border-white"></div>
                        <div className="ml-10">
                          <p className="font-medium text-sm">Container Full In</p>
                          <p className="text-xs text-gray-500">{formatDate(shipment.polEtdAt) || 'Pending'}</p>
                          <p className="text-xs text-gray-400 mt-1">Container received at {shipment.pol}</p>
                        </div>
                      </div>

                      {/* Vessel Departed */}
                      {shipment.polAtdAt && (
                        <div className="relative flex items-start mb-6">
                          <div className="absolute left-4 w-3 h-3 bg-orange-500 rounded-full -translate-x-1/2 border-2 border-white"></div>
                          <div className="ml-10">
                            <p className="font-medium text-sm">Vessel Departed</p>
                            <p className="text-xs text-gray-500">{formatDate(shipment.polAtdAt)}</p>
                            <p className="text-xs text-gray-400 mt-1">{shipment.podVesselName} - Voyage {shipment.podVoyageNumber}</p>
                          </div>
                        </div>
                      )}

                      {/* In Transit */}
                      <div className="relative flex items-start mb-6">
                        <div className="absolute left-4 w-3 h-3 bg-blue-400 rounded-full -translate-x-1/2 border-2 border-white"></div>
                        <div className="ml-10">
                          <p className="font-medium text-sm">In Transit</p>
                          <p className="text-xs text-gray-500">Current Status</p>
                          <p className="text-xs text-gray-400 mt-1">Container en route to destination</p>
                        </div>
                      </div>

                      {/* Vessel Arrived (if available) */}
                      {shipment.podAtaAt && (
                        <div className="relative flex items-start mb-6">
                          <div className="absolute left-4 w-3 h-3 bg-purple-500 rounded-full -translate-x-1/2 border-2 border-white"></div>
                          <div className="ml-10">
                            <p className="font-medium text-sm">Vessel Arrived</p>
                            <p className="text-xs text-gray-500">{formatDate(shipment.podAtaAt)}</p>
                            <p className="text-xs text-gray-400 mt-1">Arrived at {shipment.pod}</p>
                          </div>
                        </div>
                      )}

                      {/* Expected Arrival */}
                      <div className="relative flex items-start mb-6">
                        <div className="absolute left-4 w-3 h-3 bg-gray-400 rounded-full -translate-x-1/2 border-2 border-white border-dashed"></div>
                        <div className="ml-10">
                          <p className="font-medium text-sm">Expected Arrival</p>
                          <p className="text-xs text-gray-500">{formatDate(shipment.podEtaAt)}</p>
                          <p className="text-xs text-gray-400 mt-1">Estimated arrival at {shipment.pod}</p>
                        </div>
                      </div>

                      {/* Final Destination (if different) */}
                      {shipment.destinationName && shipment.destinationName !== shipment.podPortName && (
                        <div className="relative flex items-start mb-6">
                          <div className="absolute left-4 w-3 h-3 bg-red-400 rounded-full -translate-x-1/2 border-2 border-white border-dashed"></div>
                          <div className="ml-10">
                            <p className="font-medium text-sm">Final Destination</p>
                            <p className="text-xs text-gray-500">{formatDate(shipment.destinationEtaAt) || 'TBD'}</p>
                            <p className="text-xs text-gray-400 mt-1">Final delivery to {shipment.destinationName}</p>
                          </div>
                        </div>
                      )}

                      {/* Tracking Status */}
                      <div className="relative flex items-start">
                        <div className={`absolute left-4 w-3 h-3 rounded-full -translate-x-1/2 border-2 border-white ${
                          shipment.isActivelyTracked ? 'bg-green-500' : 'bg-yellow-500'
                        }`}></div>
                        <div className="ml-10">
                          <p className="font-medium text-sm">Tracking Status</p>
                          <p className="text-xs text-gray-500">
                            Last updated: {formatDate(shipment.lineTrackingLastSucceededAt)}
                          </p>
                          <div className="mt-1">
                            <Badge 
                              variant={shipment.isActivelyTracked ? "default" : "secondary"}
                              className="text-xs"
                            >
                              {shipment.isActivelyTracked ? 'Active Tracking' : 'Tracking Stopped'}
                            </Badge>
                            {shipment.lineTrackingStoppedReason && (
                              <p className="text-xs text-gray-400 mt-1">
                                Reason: {shipment.lineTrackingStoppedReason}
                              </p>
                            )}
                          </div>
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