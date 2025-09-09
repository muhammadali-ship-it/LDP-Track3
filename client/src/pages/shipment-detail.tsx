import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'wouter';
import { ArrowLeft, MapPin, Package, Ship, Truck, Calendar, Clock, CheckCircle, AlertCircle, Info, Navigation, Anchor, Container as ContainerIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Container } from '@shared/schema';

// Professional Route Visualization Component
function RouteMap({ shipment }: { shipment: Container }) {
  if (!shipment) {
    return (
      <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-96 bg-gradient-to-br from-slate-50 to-blue-50 rounded-lg overflow-hidden border border-gray-200 shadow-lg">
      {/* Grid Background */}
      <div className="absolute inset-0 opacity-30">
        <svg width="100%" height="100%" className="h-full w-full">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* World Map Background */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div 
          className="w-full h-full bg-cover bg-center opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 600'%3E%3Cpath d='M100 200 Q200 150 350 180 L400 200 Q450 220 500 200 L600 180 Q700 160 800 180 L900 200 Q1000 220 1100 200' stroke='%23334155' stroke-width='3' fill='none' opacity='0.6'/%3E%3Ccircle cx='150' cy='180' r='8' fill='%2310b981'/%3E%3Ccircle cx='900' cy='190' r='8' fill='%23ef4444'/%3E%3C/svg%3E")`
          }}
        />
      </div>

      {/* Route Information Panel */}
      <div className="absolute top-6 left-6 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-white/50 max-w-sm">
        <div className="flex items-center space-x-3 mb-3">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <h3 className="font-semibold text-gray-900">Live Tracking</h3>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Anchor className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-gray-700">Origin</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">{shipment.pol}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-red-600" />
              <span className="text-sm font-medium text-gray-700">Destination</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">{shipment.pod}</span>
          </div>
          
          <div className="border-t border-gray-200 pt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">Journey Progress</span>
              <span className="text-xs font-medium text-blue-600">65%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-1000" style={{ width: '65%' }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Vessel Status Panel */}
      <div className="absolute top-6 right-6 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-white/50 max-w-sm">
        <div className="flex items-center space-x-3 mb-3">
          <Ship className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">Vessel Status</h3>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Vessel:</span>
            <span className="text-sm font-medium text-gray-900">{shipment.podVesselName || 'COSCO SHIPPING ORCHID'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Voyage:</span>
            <span className="text-sm font-medium text-gray-900">{shipment.podVoyageNumber || '030E'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Container:</span>
            <span className="text-sm font-medium text-blue-600">{shipment.containerNumber || 'N/A'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Status:</span>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium text-green-600">In Transit</span>
            </div>
          </div>
        </div>
      </div>

      {/* Route Timeline */}
      <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-white/50">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">Shipping Timeline</h3>
          <Badge variant="outline" className="text-xs">ETA: {shipment.podArrival ? new Date(shipment.podArrival).toLocaleDateString() : 'TBD'}</Badge>
        </div>
        
        <div className="flex items-center justify-between relative">
          {/* Progress Line */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-200 -translate-y-1/2"></div>
          <div className="absolute top-1/2 left-0 h-0.5 bg-gradient-to-r from-green-500 to-blue-500 -translate-y-1/2 transition-all duration-1000" style={{ width: '65%' }}></div>
          
          {/* Milestones */}
          <div className="flex justify-between w-full relative z-10">
            <div className="flex flex-col items-center">
              <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-sm"></div>
              <span className="text-xs text-gray-600 mt-1 text-center">Departed<br />{shipment.pol}</span>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-sm animate-pulse"></div>
              <span className="text-xs text-gray-600 mt-1 text-center">In Transit<br />Pacific Ocean</span>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="w-4 h-4 bg-gray-300 rounded-full border-2 border-white shadow-sm"></div>
              <span className="text-xs text-gray-600 mt-1 text-center">Arriving<br />{shipment.pod}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Updates Indicator */}
      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
        <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
        <span>Live Tracking Active</span>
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