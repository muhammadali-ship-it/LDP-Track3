import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'wouter';
import { ArrowLeft, MapPin, Package, Ship, Truck, Calendar, Clock, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Container } from '@shared/schema';

// Sample map component - you can replace with actual map library like Leaflet or Google Maps
function RouteMap({ origin, destination }: { origin: string; destination: string }) {
  return (
    <div className="relative w-full h-96 bg-gray-100 rounded-lg overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600 font-medium">Route Map</p>
          <p className="text-sm text-gray-500 mt-2">{origin} → {destination}</p>
          <p className="text-xs text-gray-400 mt-1">Map integration pending</p>
        </div>
      </div>
      
      {/* Route visualization placeholder */}
      <div className="absolute top-4 left-4 bg-white rounded-lg shadow-md p-3">
        <div className="flex items-center space-x-2 text-sm">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span className="font-medium">{origin}</span>
        </div>
      </div>
      
      <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-md p-3">
        <div className="flex items-center space-x-2 text-sm">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <span className="font-medium">{destination}</span>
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
            {/* Basic Info Card */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Shipment Information</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Reference Numbers</span>
                  <span className="font-medium">{shipment.refNumbers || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Tags</span>
                  <div className="flex flex-wrap gap-1 justify-end">
                    {shipment.tags ? (
                      <Badge variant="secondary" className="text-xs">
                        {shipment.tags}
                      </Badge>
                    ) : (
                      <span className="text-gray-400">None</span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Customer</span>
                  <span className="font-medium">{shipment.customerName || 'N/A'}</span>
                </div>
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

            {/* Route Info Card */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <MapPin className="w-4 h-4 mr-2" />
                Route Details
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Origin (POL)</p>
                  <p className="font-medium">{shipment.polPortName || 'N/A'}</p>
                  <p className="text-xs text-gray-400">{shipment.polPortLocode}</p>
                </div>
                <div className="border-l-2 border-gray-200 ml-2 pl-3 py-2">
                  <p className="text-xs text-gray-400">Transit</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Destination (POD)</p>
                  <p className="font-medium">{shipment.podPortName || 'N/A'}</p>
                  <p className="text-xs text-gray-400">{shipment.podPortLocode}</p>
                </div>
              </div>
            </Card>

            {/* Containers Card */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <Package className="w-4 h-4 mr-2" />
                Containers ({shipment.containerCount || 0})
              </h3>
              <div className="space-y-2">
                {shipment.containerIds ? (
                  <div className="space-y-1">
                    <Badge variant="outline" className="w-full justify-start">
                      <Package className="w-3 h-3 mr-2" />
                      {shipment.bolNumber}
                    </Badge>
                  </div>
                ) : (
                  <p className="text-sm text-gray-400">No containers</p>
                )}
              </div>
            </Card>
          </div>

          {/* Right Column - Map and Timeline */}
          <div className="lg:col-span-2 space-y-6">
            {/* Route Map */}
            <Card className="p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Route Map</h3>
              <RouteMap 
                origin={shipment.polPortName || 'Origin'} 
                destination={shipment.podPortName || 'Destination'} 
              />
              
              {/* ETA Info below map */}
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">ETD</p>
                  <p className="font-medium text-sm">{formatDate(shipment.polEtdAt)}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">ETA</p>
                  <p className="font-medium text-sm">{formatDate(shipment.podEtaAt)}</p>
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
                    {/* Timeline Events */}
                    <div className="relative">
                      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                      
                      {/* Event items */}
                      <div className="relative flex items-start mb-4">
                        <div className="absolute left-4 w-2 h-2 bg-green-500 rounded-full -translate-x-1/2"></div>
                        <div className="ml-10">
                          <p className="font-medium text-sm">Vessel Departed</p>
                          <p className="text-xs text-gray-500">{formatDate(shipment.polAtdAt)}</p>
                          <p className="text-xs text-gray-400 mt-1">{shipment.podVesselName} - Voyage {shipment.podVoyageNumber}</p>
                        </div>
                      </div>
                      
                      <div className="relative flex items-start mb-4">
                        <div className="absolute left-4 w-2 h-2 bg-blue-500 rounded-full -translate-x-1/2"></div>
                        <div className="ml-10">
                          <p className="font-medium text-sm">Full In</p>
                          <p className="text-xs text-gray-500">{formatDate(shipment.createdAt)}</p>
                          <p className="text-xs text-gray-400 mt-1">{shipment.polPortName}</p>
                        </div>
                      </div>
                      
                      <div className="relative flex items-start mb-4">
                        <div className="absolute left-4 w-2 h-2 bg-gray-400 rounded-full -translate-x-1/2"></div>
                        <div className="ml-10">
                          <p className="font-medium text-sm">Positioned In</p>
                          <p className="text-xs text-gray-500">{formatDate(shipment.updatedAt)}</p>
                          <p className="text-xs text-gray-400 mt-1">Terminal: {shipment.podTerminalId || 'N/A'}</p>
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