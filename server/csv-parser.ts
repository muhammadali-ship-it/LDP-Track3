import fs from 'fs';
import path from 'path';

interface ShipmentData {
  id: string;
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
  createdAt: string;
  updatedAt: string;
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
          containerNumber: values[1] || '', // bol_number
          equipmentType: getEquipmentType(values[36] || '1'), // container_count
          shippingLine: values[6] || '', // shipping_line_name
          status: getStatus(values[32]), // line_tracking_stopped_reason
          pol: values[9] || '', // pol_port_name
          pod: values[15] || '', // pod_port_name
          podArrival: values[17] || values[19] || null, // pod_eta_at or pod_original_eta_at
          podHolds: getHoldStatus(values[32]), // line_tracking_stopped_reason
          podFees: '', // Not in CSV
          podTerminal: values[15] || '', // pod_port_name as terminal
          shipmentTags: cleanTags(values[5] || ''), // tags
          isActivelyTracked: !values[32] || values[32] === '', // no stopped reason = active
          createdAt: values[34] || '', // created_at
          updatedAt: values[35] || '', // updated_at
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