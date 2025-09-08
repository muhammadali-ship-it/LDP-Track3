import React, { useState, useMemo } from 'react';
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronRight, RefreshCw, Filter, Search } from "lucide-react";
import type { Container } from "@shared/schema";

// Real data from your CSV file
const realContainers = [
  {
    id: "1",
    containerNumber: "OOLU2764893990",
    equipmentType: "20_DS" as const,
    shippingLine: "Orient Overseas Container Line",
    status: "active" as const,
    pol: "Karachi",
    pod: "Charleston",
    podArrival: new Date("2025-11-02T12:00:00Z"),
    podHolds: "",
    podFees: "",
    podTerminal: "Charleston Terminal",
    shipmentTags: "SH-PROLINE (PVT) LTD, CO-CITADEL BRANDS LLC",
    isActivelyTracked: true,
    createdAt: new Date("2025-09-03T15:05:56Z"),
    updatedAt: new Date(),
  },
  {
    id: "2",
    containerNumber: "WHLC100FX12020",
    equipmentType: "40_DH" as const,
    shippingLine: "Wan Hai Lines",
    status: "active" as const,
    pol: "Haiphong",
    pod: "Los Angeles",
    podArrival: new Date("2025-08-07T23:58:34Z"),
    podHolds: "",
    podFees: "",
    podTerminal: "Los Angeles Terminal",
    shipmentTags: "CUS-TRANSMARINE LOGISTICS INC.",
    isActivelyTracked: true,
    createdAt: new Date("2025-08-29T22:34:11Z"),
    updatedAt: new Date(),
  },
  {
    id: "3",
    containerNumber: "HDMUKHIM06471200",
    equipmentType: "20_DS" as const,
    shippingLine: "Hyundai Merchant Marine",
    status: "active" as const,
    pol: "Port Qasim, Pakistan",
    pod: "Charleston",
    podArrival: new Date("2025-11-04T03:00:00Z"),
    podHolds: "",
    podFees: "",
    podTerminal: "Charleston Terminal",
    shipmentTags: "SH-PROLINE (PVT) LTD, CO-CITADEL BRANDS LLC",
    isActivelyTracked: true,
    createdAt: new Date("2025-08-29T21:56:27Z"),
    updatedAt: new Date(),
  },
  {
    id: "4",
    containerNumber: "ONEYKHIF20661300",
    equipmentType: "20_DS" as const,
    shippingLine: "Ocean Network Express",
    status: "active" as const,
    pol: "Karachi",
    pod: "Los Angeles",
    podArrival: new Date("2025-09-25T16:00:00Z"),
    podHolds: "",
    podFees: "",
    podTerminal: "Los Angeles Terminal",
    shipmentTags: "SH-SONIC TEXTILE INDUSTRIES (PVT) LTD.",
    isActivelyTracked: true,
    createdAt: new Date("2025-08-29T21:56:08Z"),
    updatedAt: new Date(),
  },
  {
    id: "5",
    containerNumber: "MAEU256662760",
    equipmentType: "40_DH" as const,
    shippingLine: "Maersk",
    status: "active" as const,
    pol: "Port Qasim",
    pod: "New York / New Jersey",
    podArrival: new Date("2025-09-02T11:00:00Z"),
    podHolds: "",
    podFees: "",
    podTerminal: "Maher Terminals (Maher) [E41G]",
    shipmentTags: "CUS-IAPPAREL, SR-DEAN WEST, CR-DEAN WEST",
    isActivelyTracked: true,
    createdAt: new Date("2025-08-29T21:47:46Z"),
    updatedAt: new Date(),
  },
  {
    id: "6",
    containerNumber: "HLCUSHA2507BDUS8",
    equipmentType: "20_DS" as const,
    shippingLine: "Hapag-Lloyd",
    status: "active" as const,
    pol: "Shanghai",
    pod: "New York / New Jersey",
    podArrival: new Date("2025-08-30T18:30:00Z"),
    podHolds: "",
    podFees: "",
    podTerminal: "Port Elizabeth (APM Terminals) [E425]",
    shipmentTags: "CUS-BENISON TRANSPORT INC",
    isActivelyTracked: true,
    createdAt: new Date("2025-08-29T21:47:43Z"),
    updatedAt: new Date(),
  },
  {
    id: "7",
    containerNumber: "OOLU2763617230",
    equipmentType: "20_DS" as const,
    shippingLine: "Orient Overseas Container Line",
    status: "hold" as const,
    pol: "Shanghai",
    pod: "New York / New Jersey",
    podArrival: new Date("2025-09-11T11:00:00Z"),
    podHolds: "hold-customs",
    podFees: "",
    podTerminal: "Maher Terminals (Maher) [E41G]",
    shipmentTags: "CUS-BENISON TRANSPORT INC",
    isActivelyTracked: true,
    createdAt: new Date("2025-08-29T21:47:26Z"),
    updatedAt: new Date(),
  },
  {
    id: "8",
    containerNumber: "OOLU2764034050",
    equipmentType: "20_DS" as const,
    shippingLine: "Orient Overseas Container Line", 
    status: "hold" as const,
    pol: "Shanghai",
    pod: "New York / New Jersey",
    podArrival: new Date("2025-09-14T12:00:00Z"),
    podHolds: "hold-customs",
    podFees: "",
    podTerminal: "Maher Terminals (Maher) [E41G]",
    shipmentTags: "CUS-BENISON TRANSPORT INC",
    isActivelyTracked: true,
    createdAt: new Date("2025-08-29T21:47:13Z"),
    updatedAt: new Date(),
  },
  {
    id: "9",
    containerNumber: "HLCURTM250780083",
    equipmentType: "20_DS" as const,
    shippingLine: "Hapag-Lloyd",
    status: "hold" as const,
    pol: "Rotterdam",
    pod: "New York / New Jersey",
    podArrival: new Date("2025-09-02T10:00:00Z"),
    podHolds: "hold-customs",
    podFees: "",
    podTerminal: "Maher Terminals (Maher) [E41G]",
    shipmentTags: "CUS-INTERFREIGHT HARMONIZED LOGISTICS INC",
    isActivelyTracked: true,
    createdAt: new Date("2025-08-29T21:47:08Z"),
    updatedAt: new Date(),
  }
] as Container[];

interface ContainerRowProps {
  container: Container;
  isExpanded: boolean;
  onToggle: () => void;
}

function ContainerRow({ container, isExpanded, onToggle }: ContainerRowProps) {
  const formatDate = (date: Date | null) => {
    if (!date) return '';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  const getStatusBadge = (status: string, holds: string) => {
    if (holds === 'hold-customs') {
      return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-200">hold-customs</Badge>;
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

  const filteredContainers = useMemo(() => {
    return realContainers.filter(container => {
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
  }, [searchTerm, activelyTrackedFilter]);

  const toggleRow = (containerId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(containerId)) {
      newExpanded.delete(containerId);
    } else {
      newExpanded.add(containerId);
    }
    setExpandedRows(newExpanded);
  };

  // Allow access without authentication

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