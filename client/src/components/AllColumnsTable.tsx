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

  // ALL 43 fields from main.py Terminal49 API extraction - EXACT MATCH
  const allColumns = [
    // Core identifiers  
    { key: 'shipmentId', label: 'Shipment ID' },
    { key: 'bolNumber', label: 'Shipment Number' },
    { key: 'normalizedNumber', label: 'Normalized Number' },
    
    // Customer and reference info
    { key: 'customerName', label: 'Customer Name' },
    { key: 'refNumbers', label: 'Ref Numbers' },
    { key: 'tags', label: 'Tags' },
    
    // Shipping line info
    { key: 'shippingLineName', label: 'Shipping Line Name' },
    { key: 'shippingLineScac', label: 'Shipping Line SCAC' },
    { key: 'shippingLineShortName', label: 'Shipping Line Short Name' },
    
    // Port of Lading (Origin) info
    { key: 'polPortName', label: 'POL Port Name' },
    { key: 'polPortLocode', label: 'POL Port Locode' },
    { key: 'polEtdAt', label: 'POL ETD At' },
    { key: 'polAtdAt', label: 'POL ATD At' },
    { key: 'polOriginalEtdAt', label: 'POL Original ETD At' },
    { key: 'polTimezone', label: 'POL Timezone' },
    
    // Port of Discharge (Destination) info
    { key: 'podPortName', label: 'POD Port Name' },
    { key: 'podPortLocode', label: 'POD Port Locode' },
    { key: 'podEtaAt', label: 'POD ETA At' },
    { key: 'podAtaAt', label: 'POD ATA At' },
    { key: 'podOriginalEtaAt', label: 'POD Original ETA At' },
    { key: 'podTimezone', label: 'POD Timezone' },
    
    // POD Vessel info
    { key: 'podVesselImo', label: 'POD Vessel IMO' },
    { key: 'podVesselName', label: 'POD Vessel Name' },
    { key: 'podVoyageNumber', label: 'POD Voyage Number' },
    
    // Final destination info
    { key: 'destinationName', label: 'Destination Name' },
    { key: 'destinationLocode', label: 'Destination Locode' },
    { key: 'destinationEtaAt', label: 'Destination ETA At' },
    { key: 'destinationAtaAt', label: 'Destination ATA At' },
    { key: 'destinationOriginalEtaAt', label: 'Destination Original ETA At' },
    { key: 'destinationTimezone', label: 'Destination Timezone' },
    
    // Line tracking info
    { key: 'lineTrackingLastAttemptedAt', label: 'Line Tracking Last Attempted At' },
    { key: 'lineTrackingLastSucceededAt', label: 'Line Tracking Last Succeeded At' },
    { key: 'lineTrackingStoppedAt', label: 'Line Tracking Stopped At' },
    { key: 'lineTrackingStoppedReason', label: 'Line Tracking Stopped Reason' },
    
    // Timestamps
    { key: 'createdAt', label: 'Created At' },
    { key: 'updatedAt', label: 'Updated At' },
    
    // Container info
    { key: 'containerCount', label: 'Container Count' },
    { key: 'containerIds', label: 'Container IDs' },
    
    // Relationship IDs
    { key: 'podTerminalId', label: 'POD Terminal ID' },
    { key: 'portOfDischargeId', label: 'Port Of Discharge ID' },
    { key: 'portOfLadingId', label: 'Port Of Lading ID' },
    { key: 'destinationId', label: 'Destination ID' },
    { key: 'destinationTerminalId', label: 'Destination Terminal ID' }
  ];

  const getValue = (container: Container, key: string) => {
    let value = (container as any)[key];
    
    // Handle null/undefined/empty values
    if (value === null || value === undefined || value === '') {
      return '-';
    }
    
    // Format dates for all datetime fields (matching main.py field names)
    if (key.includes('At') || key.includes('_at') || key === 'createdAt' || key === 'updatedAt') {
      return formatDate(value);
    }
    
    // Handle JSON arrays from main.py (ref_numbers, tags, container_ids)
    if (key === 'refNumbers' || key === 'tags' || key === 'containerIds') {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) {
          return parsed.join(', ') || '-';
        }
      } catch (e) {
        // If not valid JSON, return as-is
      }
      return value;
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
                {allColumns.map((column, index) => {
                  const isClickable = column.key === 'shipmentId' || column.key === 'bolNumber';
                  return (
                    <td key={`${column.key}-${index}-${container.id}`} className="py-2 px-3 text-gray-900 whitespace-nowrap border-r border-gray-100 last:border-r-0" data-testid={`cell-${column.key}-${container.id}`}>
                      <div className="flex items-center max-w-[200px] overflow-hidden text-ellipsis">
                        {column.key === 'bolNumber' && getStatusIndicator(container)}
                        {isClickable ? (
                          <a 
                            href={`/shipment/${container.shipmentId || container.bolNumber}`}
                            className="font-mono text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                          >
                            {getValue(container, column.key)}
                          </a>
                        ) : (
                          <span className={column.key === 'bolNumber' ? 'font-mono' : ''}>
                            {getValue(container, column.key)}
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}