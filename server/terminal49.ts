import fetch from 'node-fetch';
import { db } from './db';
import { sql } from 'drizzle-orm';

const API_KEY = process.env.TERMINAL49_API_KEY || '';
const API_BASE_URL = 'https://api.terminal49.com/v2';

interface Terminal49Container {
  id: string;
  type: string;
  attributes: {
    number?: string;
    status?: string;
    equipment_type?: string;
    last_free_day_on?: string;
    pickup_appointment_at?: string;
    available_for_pickup?: boolean;
    pod_eta_at?: string;
    pod_ata_at?: string;
    [key: string]: any;
  };
}

interface Terminal49Shipment {
  id: string;
  type: string;
  attributes: {
    bill_of_lading_number?: string;
    customer_name?: string;
    tags?: string[];
    shipping_line_name?: string;
    pol_port_name?: string;
    pod_port_name?: string;
    destination_name?: string;
    pod_eta_at?: string;
    pod_ata_at?: string;
    status?: string;
    [key: string]: any;
  };
  relationships?: {
    containers?: {
      data: Array<{ id: string; type: string }>;
    };
  };
}

export class Terminal49Client {
  private headers = {
    'Content-Type': 'application/vnd.api+json',
    'Authorization': `Token ${API_KEY}`
  };

  async fetchAllShipments(): Promise<Terminal49Shipment[]> {
    const shipments: Terminal49Shipment[] = [];
    let pageUrl: string | null = `${API_BASE_URL}/shipments`;
    let pageCount = 0;

    while (pageUrl) {
      pageCount++;
      console.log(`Fetching page ${pageCount}...`);
      
      try {
        const response = await fetch(pageUrl, { headers: this.headers });
        if (!response.ok) {
          throw new Error(`API responded with status: ${response.status}`);
        }
        
        const data = await response.json() as any;
        shipments.push(...(data.data || []));
        
        // Get next page URL
        const nextUrl = data.links?.next;
        if (nextUrl) {
          pageUrl = nextUrl.startsWith('http') ? nextUrl : `https://api.terminal49.com${nextUrl}`;
        } else {
          pageUrl = null;
        }
      } catch (error) {
        console.error(`Error fetching page ${pageCount}:`, error);
        break;
      }
    }

    console.log(`Fetched ${shipments.length} shipments across ${pageCount} pages`);
    return shipments;
  }

  async fetchContainer(containerId: string): Promise<Terminal49Container | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/containers/${containerId}`, {
        headers: this.headers
      });
      
      if (!response.ok) {
        console.error(`Failed to fetch container ${containerId}: ${response.status}`);
        return null;
      }
      
      const data = await response.json() as any;
      return data.data;
    } catch (error) {
      console.error(`Error fetching container ${containerId}:`, error);
      return null;
    }
  }

  async importShipmentsToDatabase(shipments: Terminal49Shipment[]): Promise<number> {
    let importedCount = 0;
    
    for (const shipment of shipments) {
      const attributes = shipment.attributes || {};
      const containerIds = shipment.relationships?.containers?.data || [];
      
      // Create at least one container record per shipment
      if (containerIds.length === 0) {
        containerIds.push({ id: shipment.id, type: 'container' });
      }
      
      for (let idx = 0; idx < containerIds.length; idx++) {
        const containerId = containerIds[idx].id;
        
        // Fetch actual container details if possible
        let containerNumber = `CONT${idx + 1}_${attributes.bill_of_lading_number?.substring(0, 10) || shipment.id.substring(0, 10)}`;
        let equipmentType = '40HC';
        let availableForPickup = false;
        
        const containerDetails = await this.fetchContainer(containerId);
        if (containerDetails?.attributes) {
          containerNumber = containerDetails.attributes.number || containerNumber;
          equipmentType = containerDetails.attributes.equipment_type || equipmentType;
          availableForPickup = containerDetails.attributes.available_for_pickup || false;
        }
        
        try {
          await db.execute(sql`
            INSERT INTO containers (
              id, shipment_id, bol_number, container_number, customer_name, tags,
              shipping_line_name, pol_port_name, pod_port_name, destination_name,
              pod_eta_at, pod_ata_at, status, equipment_type, available_for_pickup,
              normalized_number
            ) VALUES (
              ${containerId},
              ${shipment.id},
              ${attributes.bill_of_lading_number || ''},
              ${containerNumber},
              ${attributes.customer_name || 'Unknown'},
              ${JSON.stringify(attributes.tags || [])},
              ${attributes.shipping_line_name || ''},
              ${attributes.pol_port_name || ''},
              ${attributes.pod_port_name || ''},
              ${attributes.destination_name || attributes.pod_port_name || ''},
              ${attributes.pod_eta_at || null},
              ${attributes.pod_ata_at || null},
              ${attributes.pod_ata_at ? 'completed' : 'active'},
              ${equipmentType},
              ${availableForPickup},
              ${attributes.bill_of_lading_number || ''}
            ) ON CONFLICT (id) DO UPDATE SET
              status = EXCLUDED.status,
              pod_eta_at = EXCLUDED.pod_eta_at,
              pod_ata_at = EXCLUDED.pod_ata_at,
              available_for_pickup = EXCLUDED.available_for_pickup
          `);
          importedCount++;
        } catch (error) {
          console.error(`Error importing container ${containerId}:`, error);
        }
      }
    }
    
    return importedCount;
  }

  async processWebhook(webhookData: any): Promise<void> {
    if (!webhookData?.data) return;
    
    const data = webhookData.data;
    const resourceType = data.type || webhookData.resource_type;
    
    if (resourceType === 'container') {
      const containerId = data.id;
      const attributes = data.attributes || {};
      
      // Update container in database
      const updates: any = {};
      if (attributes.status !== undefined) updates.status = attributes.status;
      if (attributes.pod_eta_at !== undefined) updates.pod_eta_at = attributes.pod_eta_at;
      if (attributes.pod_ata_at !== undefined) updates.pod_ata_at = attributes.pod_ata_at;
      if (attributes.available_for_pickup !== undefined) updates.available_for_pickup = attributes.available_for_pickup;
      if (attributes.last_free_day_on !== undefined) updates.last_free_day_on = attributes.last_free_day_on;
      
      if (Object.keys(updates).length > 0) {
        try {
          // Build dynamic update query
          const setClauses = Object.entries(updates).map(([key, value]) => 
            sql`${sql.identifier(key)} = ${value}`
          );
          
          await db.execute(sql`
            UPDATE containers 
            SET ${sql.join(setClauses, sql`, `)}
            WHERE id = ${containerId}
          `);
          
          console.log(`Updated container ${containerId}`);
        } catch (error) {
          console.error(`Error updating container ${containerId}:`, error);
        }
      }
    } else if (resourceType === 'shipment') {
      // For shipments, update all related containers
      const shipmentId = data.id;
      const attributes = data.attributes || {};
      
      if (attributes.pod_eta_at !== undefined || attributes.status !== undefined) {
        try {
          const updates: any = {};
          if (attributes.pod_eta_at !== undefined) updates.pod_eta_at = attributes.pod_eta_at;
          if (attributes.status !== undefined) updates.status = attributes.status;
          
          const setClauses = Object.entries(updates).map(([key, value]) => 
            sql`${sql.identifier(key)} = ${value}`
          );
          
          await db.execute(sql`
            UPDATE containers 
            SET ${sql.join(setClauses, sql`, `)}
            WHERE shipment_id = ${shipmentId}
          `);
          
          console.log(`Updated shipment ${shipmentId} containers`);
        } catch (error) {
          console.error(`Error updating shipment ${shipmentId}:`, error);
        }
      }
    }
  }
}

export const terminal49Client = new Terminal49Client();