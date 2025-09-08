import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { Container } from "@shared/schema";

interface AllColumnsTableProps {
  containers: Container[];
}

export default function AllColumnsTable({ containers }: AllColumnsTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString; // Return as-is if not a valid date
    
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const allColumns = [
    // Row 1
    { key: 'containerNumber', label: 'Container' },
    { key: 'shipmentId', label: 'Shipment' },
    { key: 'equipmentType', label: 'Equipment' },
    { key: 'shippingLineName', label: 'Shipping line' },
    { key: 'polPortName', label: 'POL' },
    { key: 'podPortName', label: 'POD' },
    { key: 'podEtaAt', label: 'POD Arrival' },
    { key: 'podHolds', label: 'POD Holds' },
    { key: 'podFees', label: 'POD Fees' },
    { key: 'podTerminal', label: 'POD Terminal' },
    
    // Row 2
    { key: 'createdAt', label: 'Date added' },
    { key: 'refNumbers', label: 'Ref numbers' },
    { key: 'podFullOut', label: 'POD Full Out' },
    { key: 'podOriginalEtaAt', label: 'POD ETA' },
    { key: 'lfdCombined', label: 'LFD (combined)' },
    { key: 'podPickupAppointment', label: 'POD Pickup Appointment' },
    { key: 'podDischarged', label: 'POD Discharged' },
    { key: 'emptyReturned', label: 'Empty Returned' },
    { key: 'podYardLocation', label: 'POD Yard Location' },
    
    // Row 3
    { key: 'podAtaAt', label: 'POD ATA' },
    { key: 'podAvailability', label: 'POD Availability' },
    { key: 'podDaysSinceFullOut', label: 'POD Days since Full Out' },
    { key: 'ind', label: 'IND' },
    { key: 'podRailDeparted', label: 'POD Rail Departed' },
    { key: 'indUnloaded', label: 'IND Unloaded' },
    { key: 'indTerminal', label: 'IND Terminal' },
    { key: 'destinationEtaAt', label: 'IND ETA' },
    { key: 'indFullOut', label: 'IND Full Out' },
    { key: 'railCarrier', label: 'Rail Carrier' },
    { key: 'destinationAtaAt', label: 'IND ATA' },
    
    // Row 4
    { key: 'indDaysSinceFullOut', label: 'IND Days since Full Out' },
    { key: 'podRailLoaded', label: 'POD Rail Loaded' },
    { key: 'railLfd', label: 'Rail LFD' }
  ];

  const getValue = (container: Container, key: string) => {
    let value = (container as any)[key];
    if (value === null || value === undefined || value === '') {
      // Handle calculated/derived fields
      switch (key) {
        case 'podFullOut':
        case 'lfdCombined':
        case 'podPickupAppointment':
        case 'podDischarged':
        case 'emptyReturned':
        case 'podYardLocation':
        case 'podAvailability':
        case 'podDaysSinceFullOut':
        case 'ind':
        case 'podRailDeparted':
        case 'indUnloaded':
        case 'indTerminal':
        case 'indFullOut':
        case 'railCarrier':
        case 'indDaysSinceFullOut':
        case 'podRailLoaded':
        case 'railLfd':
          return '-';
        default:
          return '-';
      }
    }
    
    // Format dates for date fields
    if (key.includes('At') || key.includes('at') || key === 'createdAt') {
      return formatDate(value);
    }
    
    // Handle equipment type formatting
    if (key === 'equipmentType') {
      if (value === '40_DH') return "40' DH";
      if (value === '20_DS') return "20' DS";
      if (value === '40_HC') return "40' HC";
      return value.replace('_', "' ");
    }
    
    return value;
  };

  const getStatusIndicator = (container: Container) => {
    if (container.podHolds && container.podHolds.includes('hold')) {
      return <div className="w-2 h-2 bg-yellow-400 rounded-full mr-2"></div>;
    }
    if (container.isActivelyTracked) {
      return <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>;
    }
    return <div className="w-2 h-2 bg-gray-400 rounded-full mr-2"></div>;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-max" data-testid="table-all-columns">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {allColumns.map((column, index) => (
                <th key={`${column.key}-${index}`} className="py-3 px-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[120px] whitespace-nowrap border-r border-gray-200 last:border-r-0">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {containers.map((container) => (
              <tr key={container.id} className="hover:bg-gray-50/30 transition-colors text-sm" data-testid={`row-all-columns-${container.id}`}>
                {allColumns.map((column, index) => (
                  <td key={`${column.key}-${index}-${container.id}`} className="py-2 px-3 text-gray-900 whitespace-nowrap border-r border-gray-100 last:border-r-0" data-testid={`cell-${column.key}-${container.id}`}>
                    <div className="flex items-center max-w-[200px] overflow-hidden text-ellipsis">
                      {column.key === 'containerNumber' && getStatusIndicator(container)}
                      <span className={column.key === 'containerNumber' ? 'font-mono text-blue-600' : ''}>
                        {getValue(container, column.key)}
                      </span>
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}