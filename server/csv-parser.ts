import fs from 'fs';
import path from 'path';

interface ShipmentData {
  id: string;
  // All CSV columns
  shipmentId: string;
  bolNumber: string;
  normalizedNumber: string;
  customerName: string;
  refNumbers: string;
  tags: string;
  shippingLineName: string;
  shippingLineScac: string;
  shippingLineShortName: string;
  polPortName: string;
  polPortLocode: string;
  polEtdAt: string;
  polAtdAt: string;
  polOriginalEtdAt: string;
  polTimezone: string;
  podPortName: string;
  podPortLocode: string;
  podEtaAt: string;
  podAtaAt: string;
  podOriginalEtaAt: string;
  podTimezone: string;
  podVesselImo: string;
  podVesselName: string;
  podVoyageNumber: string;
  destinationName: string;
  destinationLocode: string;
  destinationEtaAt: string;
  destinationAtaAt: string;
  destinationOriginalEtaAt: string;
  destinationTimezone: string;
  lineTrackingLastAttemptedAt: string;
  lineTrackingLastSucceededAt: string;
  lineTrackingStoppedAt: string;
  lineTrackingStoppedReason: string;
  containerCount: string;
  containerIds: string;
  podTerminalId: string;
  portOfDischargeId: string;
  portOfLadingId: string;
  destinationId: string;
  destinationTerminalId: string;
  createdAt: string;
  updatedAt: string;
  
  // Legacy fields for backward compatibility
  containerNumber: string;
  equipmentType: string;
  shippingLine: string;
  status: string;
  pol: string;
  pod: string;
  podArrival: string | null;
  podHolds: string;
  podFees: string;
  podTerminal: string;
  shipmentTags: string;
  isActivelyTracked: boolean;
}

export function parseCsvData(): ShipmentData[] {
  try {
    const csvPath = path.join(process.cwd(), 'shipments_data_20250905_204751.csv');
    const csvContent = fs.readFileSync(csvPath, 'utf-8');
    
    const lines = csvContent.trim().split('\n');
    const headers = lines[0].split(',');
    
    const shipments: ShipmentData[] = [];
    
    for (let i = 1; i < lines.length && i <= 50; i++) { // Limit to first 50 for performance
      const values = parseCSVLine(lines[i]);
      
      if (values.length >= headers.length) {
        const shipment: ShipmentData = {
          id: i.toString(),
          // All CSV columns mapped directly
          shipmentId: values[0] || '',
          bolNumber: values[1] || '',
          normalizedNumber: values[2] || '',
          customerName: values[3] || '',
          refNumbers: cleanTags(values[4] || ''),
          tags: cleanTags(values[5] || ''),
          shippingLineName: values[6] || '',
          shippingLineScac: values[7] || '',
          shippingLineShortName: values[8] || '',
          polPortName: values[9] || '',
          polPortLocode: values[10] || '',
          polEtdAt: values[11] || '',
          polAtdAt: values[12] || '',
          polOriginalEtdAt: values[13] || '',
          polTimezone: values[14] || '',
          podPortName: values[15] || '',
          podPortLocode: values[16] || '',
          podEtaAt: values[17] || '',
          podAtaAt: values[18] || '',
          podOriginalEtaAt: values[19] || '',
          podTimezone: values[20] || '',
          podVesselImo: values[21] || '',
          podVesselName: values[22] || '',
          podVoyageNumber: values[23] || '',
          destinationName: values[24] || '',
          destinationLocode: values[25] || '',
          destinationEtaAt: values[26] || '',
          destinationAtaAt: values[27] || '',
          destinationOriginalEtaAt: values[28] || '',
          destinationTimezone: values[29] || '',
          lineTrackingLastAttemptedAt: values[30] || '',
          lineTrackingLastSucceededAt: values[31] || '',
          lineTrackingStoppedAt: values[32] || '',
          lineTrackingStoppedReason: values[33] || '',
          containerCount: values[36] || '',
          containerIds: cleanTags(values[37] || ''),
          podTerminalId: values[38] || '',
          portOfDischargeId: values[39] || '',
          portOfLadingId: values[40] || '',
          destinationId: values[41] || '',
          destinationTerminalId: values[42] || '',
          createdAt: values[34] || '',
          updatedAt: values[35] || '',
          
          // Legacy fields for backward compatibility
          containerNumber: getFirstContainerId(values[37]), // Extract first container from container_ids
          equipmentType: getEquipmentType(values[36] || '1'), // container_count
          shippingLine: values[6] || '', // shipping_line_name
          status: getStatus(values[33]), // line_tracking_stopped_reason
          pol: values[9] || '', // pol_port_name
          pod: values[15] || '', // pod_port_name
          podArrival: values[17] || values[19] || null, // pod_eta_at or pod_original_eta_at
          podHolds: getHoldStatus(values[33]), // line_tracking_stopped_reason
          podFees: '', // Not in CSV
          podTerminal: values[15] || '', // pod_port_name as terminal
          shipmentTags: cleanTags(values[5] || ''), // tags
          isActivelyTracked: !values[33] || values[33] === '', // no stopped reason = active
        };
        
        shipments.push(shipment);
      }
    }
    
    return shipments;
  } catch (error) {
    console.error('Error parsing CSV:', error);
    return [];
  }
}

function parseCSVLine(line: string): string[] {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
}

function getEquipmentType(containerCount: string): string {
  const count = parseInt(containerCount) || 1;
  return count > 2 ? '40_DH' : '20_DS';
}

function getStatus(stoppedReason: string): string {
  if (stoppedReason && stoppedReason !== '') {
    return 'hold';
  }
  return 'active';
}

function getHoldStatus(stoppedReason: string): string {
  if (stoppedReason === 'cancelled_by_user') {
    return 'cancelled';
  } else if (stoppedReason === 'all_containers_terminated') {
    return 'completed';
  } else if (stoppedReason && stoppedReason !== '') {
    return 'hold-customs';
  }
  return '';
}

function cleanTags(tags: string): string {
  if (!tags) return '';
  
  // Remove array brackets and quotes, clean up formatting
  return tags
    .replace(/^\["|"\]$/g, '')
    .replace(/",\s*"/g, ', ')
    .replace(/"/g, '')
    .substring(0, 100); // Limit length for display
}

function getFirstContainerId(containerIds: string): string {
  if (!containerIds) return '';
  
  // Remove array brackets and quotes, get first container ID
  const cleaned = containerIds
    .replace(/^\["|"\]$/g, '')
    .replace(/"/g, '');
  
  // Split by comma and get first container
  const containers = cleaned.split(',');
  return containers[0]?.trim() || '';
}