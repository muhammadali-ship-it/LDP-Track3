import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronDown, ChevronRight, RefreshCw, Filter, Search, Download, Table2, Grid } from "lucide-react";
import AllColumnsTable from "@/components/AllColumnsTable";
import type { Container } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// Hook to fetch real shipment data from your CSV file
function useShipmentData() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  // Set up Server-Sent Events for real-time updates
  useEffect(() => {
    const eventSource = new EventSource('/api/sse');
    
    eventSource.addEventListener('shipment_updated', (event) => {
      const data = JSON.parse(event.data);
      console.log('Shipment updated via webhook:', data);
      // Invalidate and refetch shipment data
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      toast({
        title: "Data Updated",
        description: "Shipment data has been automatically updated from Terminal49",
        duration: 3000,
      });
    });
    
    eventSource.addEventListener('container_updated', (event) => {
      const data = JSON.parse(event.data);
      console.log('Container updated via webhook:', data);
      // Invalidate and refetch shipment data
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
      toast({
        title: "Container Updated",
        description: "Container status has been automatically updated",
        duration: 3000,
      });
    });
    
    eventSource.addEventListener('transport_event', (event) => {
      const data = JSON.parse(event.data);
      console.log('Transport event via webhook:', data);
      // Invalidate and refetch shipment data
      queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
    });
    
    eventSource.onerror = (error) => {
      console.error('SSE connection error:', error);
    };
    
    return () => {
      eventSource.close();
    };
  }, [queryClient, toast]);
  
  return useQuery({
    queryKey: ['/api/shipments'],
    queryFn: async () => {
      const response = await fetch('/api/shipments', {
        cache: 'no-cache', // Ensure we always get fresh data
        headers: {
          'Cache-Control': 'no-cache',
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch shipment data');
      }
      const data = await response.json();
      return data.data as Container[];
    },
    staleTime: 0, // Data is immediately stale to ensure fresh fetches
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes (reduced since we have webhooks now)
  });
}

interface ContainerRowProps {
  container: Container;
  isExpanded: boolean;
  onToggle: () => void;
}

function ContainerRow({ container, isExpanded, onToggle }: ContainerRowProps) {
  const formatDate = (dateString: Date | string | null) => {
    if (!dateString) return '';
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    if (isNaN(date.getTime())) return '';
    
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getStatusIndicator = (status: string | null, holds: string | null) => {
    if (holds === 'hold-customs' || (holds && holds.includes('hold'))) {
      return <div className="w-2 h-2 bg-yellow-400 rounded-full mr-2"></div>;
    } else if (status === 'active' || container.isActivelyTracked) {
      return <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>;
    }
    return <div className="w-2 h-2 bg-gray-400 rounded-full mr-2"></div>;
  };

  const getStatusBadge = (holds: string | null) => {
    if (holds === 'hold-customs' || (holds && holds.includes('customs'))) {
      return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-200 text-xs">hold: customs</Badge>;
    } else if (holds === 'completed') {
      return <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200 text-xs">completed</Badge>;
    } else if (holds === 'cancelled') {
      return <Badge variant="secondary" className="bg-red-100 text-red-800 border-red-200 text-xs">cancelled</Badge>;
    }
    return '';
  };

  const getEquipmentDisplay = (equipment: string | null) => {
    if (!equipment) return '';
    if (equipment === '40_DH') return "40' DH";
    if (equipment === '20_DS') return "20' DS";
    if (equipment === '40_HC') return "40' HC";
    return equipment.replace('_', "' ");
  };

  const getShipmentNumber = (container: Container) => {
    // Return the shipment ID for the shipment column
    return container.shipmentId || '';
  };

  return (
    <>
      <tr className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors" data-testid={`row-container-${container.id}`}>
        {/* Container */}
        <td className="py-3 px-4">
          <div className="flex items-center">
            {getStatusIndicator(container.status, container.podHolds || '')}
            <button
              onClick={onToggle}
              className="mr-2 text-gray-500 hover:text-gray-700"
              data-testid={`button-expand-${container.id}`}
            >
              {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
            <a 
              href={`/shipment/${container.shipmentId || container.bolNumber || container.containerNumber}`}
              className="text-blue-600 hover:text-blue-800 hover:underline font-mono text-sm"
            >
              {container.containerNumber}
            </a>
          </div>
        </td>
        
        {/* Shipment */}
        <td className="py-3 px-4 text-sm font-mono" data-testid={`text-shipment-${container.id}`}>
          <a 
            href={`/shipment/${container.shipmentId || container.bolNumber || container.containerNumber}`}
            className="text-blue-600 hover:text-blue-800 hover:underline"
          >
            {getShipmentNumber(container)}
          </a>
        </td>
        
        {/* Equipment */}
        <td className="py-3 px-4 text-sm text-gray-900" data-testid={`text-equipment-${container.id}`}>
          {getEquipmentDisplay(container.equipmentType)}
        </td>
        
        {/* Shipping line */}
        <td className="py-3 px-4 text-sm text-gray-900" data-testid={`text-shipping-line-${container.id}`}>
          {container.shippingLine}
        </td>
        
        {/* POL */}
        <td className="py-3 px-4 text-sm text-gray-900" data-testid={`text-pol-${container.id}`}>
          {container.pol}
        </td>
        
        {/* POD */}
        <td className="py-3 px-4 text-sm text-gray-900" data-testid={`text-pod-${container.id}`}>
          {container.pod}
        </td>
        
        {/* POD Arrival */}
        <td className="py-3 px-4 text-sm text-gray-900" data-testid={`text-pod-arrival-${container.id}`}>
          {container.podArrival ? (
            <div className="flex items-center">
              <div className="w-1 h-1 bg-green-500 rounded-full mr-2"></div>
              {formatDate(container.podArrival)} EDT
            </div>
          ) : (
            <span className="text-gray-500">-</span>
          )}
        </td>
        
        {/* POD Holds */}
        <td className="py-3 px-4" data-testid={`text-pod-holds-${container.id}`}>
          {getStatusBadge(container.podHolds || '')}
        </td>
        
        {/* POD Fees */}
        <td className="py-3 px-4 text-sm text-gray-900" data-testid={`text-pod-fees-${container.id}`}>
          {container.podFees || ''}
        </td>
        
        {/* POD Terminal */}
        <td className="py-3 px-4 text-sm text-gray-900" data-testid={`text-pod-terminal-${container.id}`}>
          {container.podTerminal}
        </td>
      </tr>
      
      {isExpanded && (
        <tr className="bg-gray-50/30 border-b border-gray-100">
          <td colSpan={10} className="py-4 px-8">
            <div className="text-sm text-gray-600 space-y-2">
              <div><strong>Container Details:</strong></div>
              <div className="grid grid-cols-2 gap-4">
                <div>Status: {container.status}</div>
                <div>Equipment Type: {getEquipmentDisplay(container.equipmentType)}</div>
                <div>Actively Tracked: {container.isActivelyTracked ? 'Yes' : 'No'}</div>
                {container.shipmentTags && <div>Tags: {container.shipmentTags}</div>}
                {container.createdAt && <div>Created: {formatDate(container.createdAt)}</div>}
                {container.updatedAt && <div>Updated: {formatDate(container.updatedAt)}</div>}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default function ContainerTracking() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [activelyTrackedFilter, setActivelyTrackedFilter] = useState('YES');
  const [shipmentTags, setShipmentTags] = useState('CR-DEAN WEST, CR-MASON REED');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [currentView, setCurrentView] = useState<'standard' | 'all-columns'>('standard');
  // Fetch real shipment data from your CSV file
  const { data: containers, isLoading, error } = useShipmentData();

  const filteredContainers = useMemo(() => {
    if (!containers) return [];
    
    return containers.filter(container => {
      const matchesSearch = searchTerm === '' || 
        (container.containerNumber && container.containerNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (container.shippingLine && container.shippingLine.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (container.pol && container.pol.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (container.pod && container.pod.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesActiveFilter = activelyTrackedFilter === 'YES' 
        ? container.isActivelyTracked 
        : !container.isActivelyTracked;

      return matchesSearch && matchesActiveFilter;
    });
  }, [containers, searchTerm, activelyTrackedFilter]);

  const toggleRow = (containerId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(containerId)) {
      newExpanded.delete(containerId);
    } else {
      newExpanded.add(containerId);
    }
    setExpandedRows(newExpanded);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Container Data</h2>
          <p className="text-gray-600">Fetching your shipment information from CSV file...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Data</h2>
          <p className="text-gray-600 mb-4">Failed to load shipment data from CSV file</p>
          <Button onClick={() => window.location.reload()} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900 mb-1" data-testid="title-dashboard">
              MASON AND DEAN - CONTAINER TRACKING DASHBOARD
            </h1>
            <div className="flex items-center text-sm text-gray-500 space-x-4">
              <span>Containers in view: {filteredContainers.length}</span>
              <div className="flex items-center">
                <RefreshCw className="w-3 h-3 mr-1" />
                <span data-testid="text-last-updated">2 minutes ago</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-700">Your Containers, Tracked in Real Time</div>
            <div className="flex items-center justify-end mt-1">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              <span className="text-xs text-gray-500">Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-50 border-b border-gray-200 px-6 py-3">
        <div className="flex items-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <Input
              placeholder="BOL / ref / container"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-56 h-8 text-sm"
              data-testid="input-search"
            />
            <Search className="w-4 h-4 text-gray-400" />
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-gray-600">Filtered by</span>
            <Filter className="w-4 h-4 text-gray-400" />
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-gray-600">Actively tracked</span>
            <select 
              value={activelyTrackedFilter}
              onChange={(e) => setActivelyTrackedFilter(e.target.value)}
              className="border border-gray-300 rounded px-2 py-1 text-sm bg-white"
              data-testid="select-actively-tracked"
            >
              <option value="YES">YES</option>
              <option value="NO">NO</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-gray-600">Shipment tags</span>
            <select className="border border-gray-300 rounded px-2 py-1 text-sm bg-white w-64">
              <option>CR-DEAN WEST, CR-MASON REED</option>
            </select>
          </div>

          <div className="flex items-center space-x-2 ml-auto">
            <Button
              variant={currentView === 'standard' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentView('standard')}
              className="h-8 text-xs"
              data-testid="button-standard-view"
            >
              Standard View
            </Button>
            <Button
              variant={currentView === 'all-columns' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentView('all-columns')}
              className="h-8 text-xs"
              data-testid="button-all-columns-view"
            >
              All Columns (43)
            </Button>
          </div>
        </div>
      </div>

      {/* Container Tables - Full width */}
      <div className="px-6 py-4">
        {currentView === 'standard' ? (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="table-containers">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Container
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Shipment
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Equipment
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Shipping line
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      POL
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      POD
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      POD Arrival
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      POD Holds
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      POD Fees
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      POD Terminal
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredContainers.map((container) => (
                    <ContainerRow
                      key={container.id}
                      container={container}
                      isExpanded={expandedRows.has(container.id)}
                      onToggle={() => toggleRow(container.id)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <AllColumnsTable containers={filteredContainers} />
        )}
      </div>
    </div>
  );
}