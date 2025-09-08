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
    { key: 'podEtaAt', label: 'POD ETA' },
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

  return (
    <Card className="overflow-hidden">
      <div className="bg-gray-50 border-b border-gray-200 p-4">
        <h3 className="text-lg font-semibold text-gray-900">Complete Container Data ({allColumns.length} columns)</h3>
        <p className="text-sm text-gray-600 mt-1">All container tracking data fields arranged as specified</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full min-w-max" data-testid="table-all-columns">
          <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
            <tr>
              <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[120px]">
                Actions
              </th>
              {allColumns.map((column) => (
                <th key={column.key} className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[150px] whitespace-nowrap">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {containers.map((container) => (
              <tr key={container.id} className="hover:bg-gray-50/50 transition-colors" data-testid={`row-all-columns-${container.id}`}>
                <td className="py-3 px-4 sticky left-0 bg-white border-r border-gray-200">
                  <button
                    onClick={() => toggleRow(container.id)}
                    className="flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium"
                    data-testid={`button-expand-all-${container.id}`}
                  >
                    {expandedRows.has(container.id) ? 
                      <ChevronDown className="w-4 h-4 mr-1" /> : 
                      <ChevronRight className="w-4 h-4 mr-1" />
                    }
                    {expandedRows.has(container.id) ? 'Collapse' : 'Expand'}
                  </button>
                </td>
                {allColumns.map((column) => (
                  <td key={column.key} className="py-3 px-4 text-sm text-gray-900 whitespace-nowrap" data-testid={`cell-${column.key}-${container.id}`}>
                    <div className="max-w-[200px] overflow-hidden text-ellipsis">
                      {getValue(container, column.key)}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}