import React, { useState, useMemo } from 'react';
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronRight, RefreshCw, Filter, Search, Download } from "lucide-react";
import type { Container } from "@shared/schema";

// Hook to fetch real shipment data from your CSV file
function useShipmentData() {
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
    refetchInterval: 2 * 60 * 1000, // Refresh every 2 minutes
  });
}

interface ContainerRowProps {
  container: Container;
  isExpanded: boolean;
  onToggle: () => void;
}

function ContainerRow({ container, isExpanded, onToggle }: ContainerRowProps) {
  const formatDate = (date: Date | string | null) => {
    if (!date) return '';
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric'
    }).format(dateObj);
  };

  const getStatusBadge = (status: string, holds: string) => {
    if (holds === 'hold-customs') {
      return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-200">hold-customs</Badge>;
    } else if (holds === 'completed') {
      return <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">completed</Badge>;
    } else if (holds === 'cancelled') {
      return <Badge variant="secondary" className="bg-red-100 text-red-800 border-red-200">cancelled</Badge>;
    }
    return null;
  };

  return (
    <>
      <tr className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors" data-testid={`row-container-${container.id}`}>
        <td className="py-3 px-4">
          <button
            onClick={onToggle}
            className="flex items-center text-blue-600 hover:text-blue-800 font-mono text-sm"
            data-testid={`button-expand-${container.id}`}
          >
            {isExpanded ? <ChevronDown className="w-4 h-4 mr-1" /> : <ChevronRight className="w-4 h-4 mr-1" />}
            {container.containerNumber}
          </button>
        </td>
        <td className="py-3 px-4 text-sm text-gray-600" data-testid={`text-shipment-${container.id}`}>
          {container.containerNumber.slice(4)}
        </td>
        <td className="py-3 px-4 text-sm text-gray-600" data-testid={`text-equipment-${container.id}`}>
          {container.equipmentType.replace('_', ' ')}
        </td>
        <td className="py-3 px-4 text-sm text-gray-600" data-testid={`text-shipping-line-${container.id}`}>
          {container.shippingLine}
        </td>
        <td className="py-3 px-4 text-sm text-gray-600" data-testid={`text-pol-${container.id}`}>
          {container.pol}
        </td>
        <td className="py-3 px-4 text-sm text-gray-600" data-testid={`text-pod-${container.id}`}>
          {container.pod}
        </td>
        <td className="py-3 px-4 text-sm text-gray-600" data-testid={`text-pod-arrival-${container.id}`}>
          {formatDate(container.podArrival)} EDT ({formatDate(container.podArrival)})
        </td>
        <td className="py-3 px-4" data-testid={`text-pod-holds-${container.id}`}>
          {getStatusBadge(container.status, container.podHolds || '')}
        </td>
        <td className="py-3 px-4 text-sm text-gray-600" data-testid={`text-pod-fees-${container.id}`}>
          {container.podFees}
        </td>
        <td className="py-3 px-4 text-sm text-gray-600" data-testid={`text-pod-terminal-${container.id}`}>
          {container.podTerminal}
        </td>
        <td className="py-3 px-4 text-sm text-gray-600" data-testid={`text-date-add-${container.id}`}>
          {formatDate(container.createdAt)}
        </td>
      </tr>
      {isExpanded && (
        <tr className="bg-gray-50/30 border-b border-gray-100">
          <td colSpan={11} className="py-4 px-8">
            <div className="text-sm text-gray-600 space-y-2">
              <div><strong>Container Details:</strong></div>
              <div>Status: {container.status}</div>
              <div>Equipment Type: {container.equipmentType}</div>
              <div>Actively Tracked: {container.isActivelyTracked ? 'Yes' : 'No'}</div>
              {container.shipmentTags && <div>Tags: {container.shipmentTags}</div>}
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
  const [isDownloading, setIsDownloading] = useState(false);
  const queryClient = useQueryClient();
  
  // Fetch real shipment data from your CSV file
  const { data: containers, isLoading, error } = useShipmentData();

  // Function to create and download fresh CSV data
  const handleDownloadFreshData = async () => {
    setIsDownloading(true);
    try {
      // First create the CSV file
      const response = await fetch('/api/create-fresh-csv');
      
      if (!response.ok) {
        throw new Error('Failed to create fresh CSV file');
      }

      const result = await response.json();
      console.log('Fresh CSV file created successfully:', result.filename);
      
      // Now download the created CSV file
      const downloadResponse = await fetch(`/api/download-csv/${result.filename}`);
      
      if (!downloadResponse.ok) {
        throw new Error('Failed to download CSV file');
      }

      // Create blob and download the file
      const blob = await downloadResponse.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = result.filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      // Show success message and refresh dashboard data
      console.log('CSV file downloaded successfully');
      
      // Wait a moment for the new file to be processed, then refresh dashboard data
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['/api/shipments'] });
        queryClient.refetchQueries({ queryKey: ['/api/shipments'] });
      }, 2000); // Wait 2 seconds to ensure the new CSV file is ready
      
    } catch (error) {
      console.error('CSV creation/download failed:', error);
      alert('Failed to create and download fresh CSV file. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const filteredContainers = useMemo(() => {
    if (!containers) return [];
    
    return containers.filter(container => {
      const matchesSearch = searchTerm === '' || 
        container.containerNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        container.shippingLine.toLowerCase().includes(searchTerm.toLowerCase()) ||
        container.pol.toLowerCase().includes(searchTerm.toLowerCase()) ||
        container.pod.toLowerCase().includes(searchTerm.toLowerCase());
      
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="title-dashboard">
                  LDP LOGISTICS - CONTAINER TRACKING DASHBOARD
                </h1>
                <div className="flex items-center text-sm text-gray-500 space-x-4">
                  <span data-testid="text-containers-count">Containers in view: {filteredContainers.length}</span>
                  <div className="flex items-center">
                    <RefreshCw className="w-4 h-4 mr-1" />
                    <span data-testid="text-last-updated">2 minutes ago</span>
                  </div>
                  <Button 
                    onClick={handleDownloadFreshData}
                    disabled={isDownloading}
                    variant="outline"
                    size="sm"
                    className="ml-4"
                    data-testid="button-download-fresh"
                  >
                    {isDownloading ? (
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4 mr-2" />
                    )}
                    {isDownloading ? 'Creating...' : 'Get Fresh CSV'}
                  </Button>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500 mb-1">Your Containers, Tracked in Real Time</div>
                <div className="w-4 h-4 bg-gray-300 rounded-full inline-block"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4">
            <div className="flex items-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <Search className="w-4 h-4 text-gray-400" />
                <Input
                  placeholder="BOL / ref / container"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-48 h-8"
                  data-testid="input-search"
                />
                <button className="text-gray-400 hover:text-gray-600">
                  ✕
                </button>
              </div>
              
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">Filtered by</span>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-gray-600">Actively tracked</span>
                <select 
                  value={activelyTrackedFilter}
                  onChange={(e) => setActivelyTrackedFilter(e.target.value)}
                  className="border border-gray-300 rounded px-2 py-1 text-sm"
                  data-testid="select-actively-tracked"
                >
                  <option value="YES">YES</option>
                  <option value="NO">NO</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-gray-600">Shipment tags</span>
                <Input
                  value={shipmentTags}
                  onChange={(e) => setShipmentTags(e.target.value)}
                  className="w-64 h-8"
                  data-testid="input-shipment-tags"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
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
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date add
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
      </div>
    </div>
  );
}