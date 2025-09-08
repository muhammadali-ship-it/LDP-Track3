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
    { key: 'shipmentId', label: 'Shipment ID' },
    { key: 'bolNumber', label: 'BOL Number' },
    { key: 'normalizedNumber', label: 'Normalized Number' },
    { key: 'customerName', label: 'Customer Name' },
    { key: 'refNumbers', label: 'Ref Numbers' },
    { key: 'tags', label: 'Tags' },
    { key: 'shippingLineName', label: 'Shipping Line Name' },
    { key: 'shippingLineScac', label: 'Shipping Line SCAC' },
    { key: 'shippingLineShortName', label: 'Shipping Line Short Name' },
    { key: 'polPortName', label: 'POL Port Name' },
    { key: 'polPortLocode', label: 'POL Port Locode' },
    { key: 'polEtdAt', label: 'POL ETD At' },
    { key: 'polAtdAt', label: 'POL ATD At' },
    { key: 'polOriginalEtdAt', label: 'POL Original ETD At' },
    { key: 'polTimezone', label: 'POL Timezone' },
    { key: 'podPortName', label: 'POD Port Name' },
    { key: 'podPortLocode', label: 'POD Port Locode' },
    { key: 'podEtaAt', label: 'POD ETA At' },
    { key: 'podAtaAt', label: 'POD ATA At' },
    { key: 'podOriginalEtaAt', label: 'POD Original ETA At' },
    { key: 'podTimezone', label: 'POD Timezone' },
    { key: 'podVesselImo', label: 'POD Vessel IMO' },
    { key: 'podVesselName', label: 'POD Vessel Name' },
    { key: 'podVoyageNumber', label: 'POD Voyage Number' },
    { key: 'destinationName', label: 'Destination Name' },
    { key: 'destinationLocode', label: 'Destination Locode' },
    { key: 'destinationEtaAt', label: 'Destination ETA At' },
    { key: 'destinationAtaAt', label: 'Destination ATA At' },
    { key: 'destinationOriginalEtaAt', label: 'Destination Original ETA At' },
    { key: 'destinationTimezone', label: 'Destination Timezone' },
    { key: 'lineTrackingLastAttemptedAt', label: 'Line Tracking Last Attempted At' },
    { key: 'lineTrackingLastSucceededAt', label: 'Line Tracking Last Succeeded At' },
    { key: 'lineTrackingStoppedAt', label: 'Line Tracking Stopped At' },
    { key: 'lineTrackingStoppedReason', label: 'Line Tracking Stopped Reason' },
    { key: 'containerCount', label: 'Container Count' },
    { key: 'containerIds', label: 'Container IDs' },
    { key: 'podTerminalId', label: 'POD Terminal ID' },
    { key: 'portOfDischargeId', label: 'Port Of Discharge ID' },
    { key: 'portOfLadingId', label: 'Port Of Lading ID' },
    { key: 'destinationId', label: 'Destination ID' },
    { key: 'destinationTerminalId', label: 'Destination Terminal ID' },
    { key: 'createdAt', label: 'Created At' },
    { key: 'updatedAt', label: 'Updated At' }
  ];

  const getValue = (container: Container, key: string) => {
    const value = (container as any)[key];
    if (value === null || value === undefined || value === '') return '-';
    
    // Format dates for date fields
    if (key.includes('At') || key.includes('at')) {
      return formatDate(value);
    }
    
    return value;
  };

  return (
    <Card className="overflow-hidden">
      <div className="bg-gray-50 border-b border-gray-200 p-4">
        <h3 className="text-lg font-semibold text-gray-900">All CSV Data Columns ({allColumns.length} columns)</h3>
        <p className="text-sm text-gray-600 mt-1">Complete Terminal49 shipment data with all 43 columns from the CSV file</p>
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