import fetch from 'node-fetch';
import { db } from './db';
import { sql } from 'drizzle-orm';

const API_KEY = process.env.TERMINAL49_API_KEY || '';
const API_BASE_URL = 'https://api.terminal49.com/v2';

interface Terminal49Event {
  id: string;
  type: string;
  attributes: {
    event_type?: string;
    event_description?: string;
    location?: string;
    timestamp?: string;
    vessel?: {
      name?: string;
      imo?: string;
      voyage_number?: string;
    };
    terminal?: {
      name?: string;
      firms_code?: string;
    };
    [key: string]: any;
  };
}

interface Terminal49Container {
  id: string;
  type: string;
  attributes: {
    number?: string;
    status?: string;
    equipment_type?: string;
    size_type?: string;
    last_free_day_on?: string;
    pickup_appointment_at?: string;
    available_for_pickup?: boolean;
    pod_eta_at?: string;
    pod_ata_at?: string;
    pod_full_out_at?: string;
    pod_discharged_at?: string;
    empty_terminated_at?: string;
    holds_at_pod_terminal?: any[];
    fees_at_pod_terminal?: any[];
    [key: string]: any;
  };
  relationships?: {
    transport_events?: {
      data: Array<{ id: string; type: string }>;
    };
  };
}

interface Terminal49Shipment {
  id: string;
  type: string;
  attributes: {
    bill_of_lading_number?: string;
    reference_numbers?: string[];
    customer_name?: string;
    tags?: string[];
    shipping_line_name?: string;
    shipping_line_scac?: string;
    pol_port_name?: string;
    pol_port_locode?: string;
    pol_etd_at?: string;
    pol_atd_at?: string;
    pod_port_name?: string;
    pod_port_locode?: string;
    pod_eta_at?: string;
    pod_ata_at?: string;
    destination_name?: string;
    destination_locode?: string;
    destination_eta_at?: string;
    destination_ata_at?: string;
    status?: string;
    container_count?: number;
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
    let pageUrl: string | null = `${API_BASE_URL}/shipments?include=containers&page[size]=50`;
    let pageCount = 0;

    while (pageUrl) {
      pageCount++;
      console.log(`Fetching shipments page ${pageCount} from: ${pageUrl}`);
      
      try {
        const response = await fetch(pageUrl, { headers: this.headers });
        if (!response.ok) {
          const errorText = await response.text();
          console.error(`API Error Response:`, errorText);
          throw new Error(`API responded with status: ${response.status}`);
        }
        
        const data = await response.json() as any;
        const pageShipments = data.data || [];
        shipments.push(...pageShipments);
        
        // Also capture included containers if present
        if (data.included) {
          console.log(`Page ${pageCount} includes ${data.included.length} container records`);
        }
        
        console.log(`Page ${pageCount}: fetched ${pageShipments.length} shipments (total: ${shipments.length})`);
        
        // Get next page URL
        const nextUrl = data.links?.next;
        if (nextUrl && pageShipments.length > 0) {
          pageUrl = nextUrl.startsWith('http') ? nextUrl : `https://api.terminal49.com${nextUrl}`;
          // Ensure include parameter is preserved
          if (pageUrl && !pageUrl.includes('include=containers')) {
            pageUrl += '&include=containers';
          }
        } else {
          pageUrl = null;
        }
        
        // Add a small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Error fetching page ${pageCount}:`, error);
        break;
      }
    }

    console.log(`Total fetched: ${shipments.length} shipments across ${pageCount} pages`);
    return shipments;
  }

  async fetchContainer(containerId: string): Promise<Terminal49Container | null> {
    try {
      const url = `${API_BASE_URL}/containers/${containerId}?include=transport_events`;
      const response = await fetch(url, {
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

  async fetchContainerEvents(containerId: string): Promise<Terminal49Event[]> {
    try {
      const url = `${API_BASE_URL}/containers/${containerId}/transport_events`;
      const response = await fetch(url, {
        headers: this.headers
      });
      
      if (!response.ok) {
        console.error(`Failed to fetch events for container ${containerId}: ${response.status}`);
        return [];
      }
      
      const data = await response.json() as any;
      return data.data || [];
    } catch (error) {
      console.error(`Error fetching events for container ${containerId}:`, error);
      return [];
    }
  }

  async fetchShipmentContainers(shipmentId: string): Promise<any[]> {
    try {
      const url = `${API_BASE_URL}/shipments/${shipmentId}/containers`;
      const response = await fetch(url, { headers: this.headers });
      
      if (!response.ok) {
        console.error(`Failed to fetch containers for shipment ${shipmentId}: ${response.status}`);
        return [];
      }
      
      const data = await response.json() as any;
      return data.data || [];
    } catch (error) {
      console.error(`Error fetching containers for shipment ${shipmentId}:`, error);
      return [];
    }
  }

  async importShipmentsToDatabase(shipments: Terminal49Shipment[]): Promise<{ 
    shipmentsImported: number; 
    containersImported: number; 
    eventsImported: number; 
  }> {
    let shipmentsImported = 0;
    let containersImported = 0;
    let eventsImported = 0;
    
    console.log(`Starting import of ${shipments.length} shipments...`);
    
    for (const shipment of shipments) {
      const attributes = shipment.attributes || {};
      const bol = attributes.bill_of_lading_number;
      
      // Log specific shipments we're tracking
      if (bol && bol.includes('ZIMUSNH7824504')) {
        console.log(`Processing tracked shipment: ${bol} (ID: ${shipment.id})`);
      }
      
      try {
        // Insert or update shipment
        await db.execute(sql`
          INSERT INTO shipments (
            id, shipment_number, container_id, created_at, updated_at
          ) VALUES (
            ${shipment.id},
            ${attributes.bill_of_lading_number || shipment.id},
            ${null},
            NOW(),
            NOW()
          ) ON CONFLICT (id) DO UPDATE SET
            shipment_number = EXCLUDED.shipment_number,
            updated_at = NOW()
        `);
        shipmentsImported++;
      } catch (error) {
        console.error(`Error importing shipment ${shipment.id}:`, error);
      }

      // Get container IDs from relationships
      let containerIds = shipment.relationships?.containers?.data || [];
      
      if (bol && bol.includes('ZIMUSNH7824504')) {
        console.log(`  - Containers in relationships: ${containerIds.length}`);
      }
      
      // If no containers in relationships, fetch them directly
      if (containerIds.length === 0) {
        const containers = await this.fetchShipmentContainers(shipment.id);
        containerIds = containers.map(c => ({ id: c.id, type: 'container' }));
        if (bol && bol.includes('ZIMUSNH7824504')) {
          console.log(`  - Fetched ${containers.length} containers via API for ${bol}`);
        }
        if (containers.length > 0) {
          console.log(`Fetched ${containers.length} containers for shipment ${shipment.id}`);
        }
      }
      
      for (const containerRef of containerIds) {
        const containerId = containerRef.id;
        
        // Fetch full container details with events
        const containerDetails = await this.fetchContainer(containerId);
        
        if (containerDetails) {
          const containerAttrs = containerDetails.attributes || {};
          
          try {
            // Insert or update container with all Terminal 49 fields
            await db.execute(sql`
              INSERT INTO containers (
                id, shipment_id, bol_number, container_number, 
                customer_name, tags, ref_numbers, shipping_line_name, shipping_line_scac,
                pol_port_name, pol_port_locode, pol_etd_at, pol_atd_at,
                pod_port_name, pod_port_locode, pod_eta_at, pod_ata_at,
                destination_name, destination_locode, destination_eta_at, destination_ata_at,
                status, equipment_type, available_for_pickup,
                last_free_day_on, pickup_appointment_at, pod_discharged_at,
                pod_full_out_at, empty_terminated_at,
                normalized_number, availability_known
              ) VALUES (
                ${containerId},
                ${shipment.id},
                ${attributes.bill_of_lading_number || ''},
                ${containerAttrs.number || `CONT_${containerId.substring(0, 10)}`},
                ${attributes.customer_name || 'Unknown'},
                ${JSON.stringify(attributes.tags || [])},
                ${JSON.stringify(attributes.ref_numbers || [])},
                ${attributes.shipping_line_name || containerAttrs.shipping_line_name || ''},
                ${attributes.shipping_line_scac || containerAttrs.shipping_line_scac || ''},
                ${attributes.port_of_lading_name || containerAttrs.pol_port_name || ''},
                ${attributes.port_of_lading_locode || containerAttrs.pol_port_locode || ''},
                ${containerAttrs.pol_etd_at || attributes.pol_etd_at || null},
                ${containerAttrs.pol_atd_at || attributes.pol_atd_at || null},
                ${attributes.port_of_discharge_name || containerAttrs.pod_port_name || ''},
                ${attributes.port_of_discharge_locode || containerAttrs.pod_port_locode || ''},
                ${attributes.pod_eta_at || containerAttrs.pod_eta_at || null},
                ${attributes.pod_ata_at || containerAttrs.pod_ata_at || null},
                ${containerAttrs.destination_name || attributes.destination_name || ''},
                ${containerAttrs.destination_locode || attributes.destination_locode || ''},
                ${containerAttrs.destination_eta_at || attributes.destination_eta_at || null},
                ${containerAttrs.destination_ata_at || attributes.destination_ata_at || null},
                ${containerAttrs.status || attributes.status || 'active'},
                ${containerAttrs.equipment_type || containerAttrs.size_type || '40HC'},
                ${containerAttrs.available_for_pickup || false},
                ${containerAttrs.last_free_day_on || null},
                ${containerAttrs.pickup_appointment_at || null},
                ${containerAttrs.pod_discharged_at || null},
                ${containerAttrs.pod_full_out_at || null},
                ${containerAttrs.empty_terminated_at || null},
                ${attributes.bill_of_lading_number || ''},
                ${containerAttrs.available_for_pickup !== undefined}
              ) ON CONFLICT (id) DO UPDATE SET
                container_number = EXCLUDED.container_number,
                ref_numbers = EXCLUDED.ref_numbers,
                pol_port_name = EXCLUDED.pol_port_name,
                pod_port_name = EXCLUDED.pod_port_name,
                status = EXCLUDED.status,
                pod_eta_at = EXCLUDED.pod_eta_at,
                pod_ata_at = EXCLUDED.pod_ata_at,
                destination_eta_at = EXCLUDED.destination_eta_at,
                destination_ata_at = EXCLUDED.destination_ata_at,
                available_for_pickup = EXCLUDED.available_for_pickup,
                last_free_day_on = EXCLUDED.last_free_day_on,
                pickup_appointment_at = EXCLUDED.pickup_appointment_at,
                pod_discharged_at = EXCLUDED.pod_discharged_at,
                pod_full_out_at = EXCLUDED.pod_full_out_at,
                empty_terminated_at = EXCLUDED.empty_terminated_at,
                availability_known = EXCLUDED.availability_known
            `);
            containersImported++;
          } catch (error) {
            console.error(`Error importing container ${containerId}:`, error);
          }
          
          // Fetch and import events for this container
          const events = await this.fetchContainerEvents(containerId);
          for (const event of events) {
            const eventAttrs = event.attributes || {};
            
            try {
              // Extract event type correctly from Terminal49 data structure
              const eventType = eventAttrs.event || eventAttrs.event_type || 'unknown';
              const eventDescription = this.getEventDescription(eventType) || '';
              
              await db.execute(sql`
                INSERT INTO container_events (
                  id, container_id, shipment_id, event_type, description,
                  location, timestamp, vessel_name, voyage_number, terminal,
                  raw_data
                ) VALUES (
                  ${event.id},
                  ${containerId},
                  ${shipment.id},
                  ${eventType},
                  ${eventDescription},
                  ${eventAttrs.location || eventAttrs.port?.name || ''},
                  ${eventAttrs.timestamp || null},
                  ${eventAttrs.vessel?.name || ''},
                  ${eventAttrs.vessel?.voyage_number || ''},
                  ${eventAttrs.terminal?.name || eventAttrs.port?.name || ''},
                  ${JSON.stringify(eventAttrs)}
                ) ON CONFLICT (id) DO UPDATE SET
                  event_type = EXCLUDED.event_type,
                  description = EXCLUDED.description,
                  location = EXCLUDED.location,
                  timestamp = EXCLUDED.timestamp,
                  raw_data = EXCLUDED.raw_data
              `);
              eventsImported++;
            } catch (error) {
              console.error(`Error importing event ${event.id}:`, error);
            }
          }
        }
        
        // Add a small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 50));
      }
    }
    
    console.log(`Import completed: ${shipmentsImported} shipments, ${containersImported} containers, ${eventsImported} events`);
    return { shipmentsImported, containersImported, eventsImported };
  }

  private getEventDescription(eventType: string): string {
    const eventMap: { [key: string]: string } = {
      'container.transport.vessel_loaded': 'Vessel Loaded',
      'container.transport.vessel_departed': 'Vessel Departed', 
      'container.transport.vessel_arrived': 'Vessel Arrived',
      'container.transport.discharged': 'Discharged',
      'container.transport.full_in': 'Full In',
      'container.transport.positioned_in': 'Positioned In',
      'container.transport.empty_out': 'Empty Out',
      'container.transport.full_out': 'Full Out',
      'container.transport.gated_in': 'Gated In',
      'container.transport.gated_out': 'Gated Out',
      'container.transport.loaded_on_vessel': 'Loaded on Vessel',
      'container.transport.cargo_hold': 'Cargo Hold',
      'container.transport.customs_hold': 'Customs Hold',
      'container.transport.freight_hold': 'Freight Hold',
      'container.transport.tmf_hold': 'TMF Hold',
      'container.transport.usda_hold': 'USDA Hold',
      'container.transport.available_for_pickup': 'Available for Pickup',
      'container.transport.out_for_delivery': 'Out for Delivery',
      'container.transport.delivered': 'Delivered'
    };
    
    return eventMap[eventType] || eventType.replace(/^container\.transport\./, '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  async processWebhook(webhookData: any): Promise<void> {
    if (!webhookData?.data) return;
    
    const data = webhookData.data;
    const resourceType = data.type || webhookData.resource_type;
    
    if (resourceType === 'container' || resourceType === 'transport_event') {
      const containerId = resourceType === 'container' ? data.id : data.relationships?.container?.data?.id;
      const attributes = data.attributes || {};
      
      if (resourceType === 'container') {
        // Insert or update container in database
        try {
          // First try to fetch full container details if this is a new container
          let containerDetails = null;
          let shipmentId = null;
          
          // Check if container exists
          const existingResult = await db.execute(sql`
            SELECT id, shipment_id FROM containers WHERE id = ${containerId}
          `);
          
          if (existingResult.rows.length === 0) {
            // New container - fetch full details from API
            console.log(`New container detected: ${containerId}, fetching full details`);
            containerDetails = await this.fetchContainer(containerId);
            
            // Try to get shipment ID from relationships
            if (data.relationships?.shipment?.data?.id) {
              shipmentId = data.relationships.shipment.data.id;
            }
          } else {
            shipmentId = existingResult.rows[0].shipment_id;
          }
          
          if (existingResult.rows.length === 0 && containerDetails) {
            // Insert new container with full data
            const containerAttrs = containerDetails.attributes || {};
            
            await db.execute(sql`
              INSERT INTO containers (
                id, shipment_id, container_number, 
                customer_name, tags, shipping_line_name,
                status, equipment_type, available_for_pickup,
                last_free_day_on, pickup_appointment_at, pod_discharged_at,
                pod_full_out_at, empty_terminated_at, pod_eta_at, pod_ata_at,
                created_at_original, updated_at_original
              ) VALUES (
                ${containerId},
                ${shipmentId},
                ${containerAttrs.number || attributes.number || `CONT_${containerId.substring(0, 10)}`},
                ${containerAttrs.customer_name || 'Unknown'},
                ${JSON.stringify(containerAttrs.tags || [])},
                ${containerAttrs.shipping_line_name || ''},
                ${containerAttrs.status || attributes.status || 'active'},
                ${containerAttrs.equipment_type || containerAttrs.size_type || '40HC'},
                ${containerAttrs.available_for_pickup || attributes.available_for_pickup || false},
                ${containerAttrs.last_free_day_on || attributes.last_free_day_on || null},
                ${containerAttrs.pickup_appointment_at || attributes.pickup_appointment_at || null},
                ${containerAttrs.pod_discharged_at || attributes.pod_discharged_at || null},
                ${containerAttrs.pod_full_out_at || attributes.pod_full_out_at || null},
                ${containerAttrs.empty_terminated_at || attributes.empty_terminated_at || null},
                ${containerAttrs.pod_eta_at || attributes.pod_eta_at || null},
                ${containerAttrs.pod_ata_at || attributes.pod_ata_at || null},
                NOW(),
                NOW()
              )
            `);
            
            console.log(`Inserted new container ${containerId} (${containerAttrs.number})`);
          } else {
            // Update existing container
            const updates: any = {};
            if (attributes.number !== undefined) updates.container_number = attributes.number;
            if (attributes.status !== undefined) updates.status = attributes.status;
            if (attributes.pod_eta_at !== undefined) updates.pod_eta_at = attributes.pod_eta_at;
            if (attributes.pod_ata_at !== undefined) updates.pod_ata_at = attributes.pod_ata_at;
            if (attributes.available_for_pickup !== undefined) updates.available_for_pickup = attributes.available_for_pickup;
            if (attributes.last_free_day_on !== undefined) updates.last_free_day_on = attributes.last_free_day_on;
            if (attributes.pod_discharged_at !== undefined) updates.pod_discharged_at = attributes.pod_discharged_at;
            if (attributes.pod_full_out_at !== undefined) updates.pod_full_out_at = attributes.pod_full_out_at;
            if (attributes.empty_terminated_at !== undefined) updates.empty_terminated_at = attributes.empty_terminated_at;
            
            if (Object.keys(updates).length > 0) {
              // Build dynamic update query
              const setClauses = Object.entries(updates).map(([key, value]) => 
                sql`${sql.identifier(key)} = ${value}`
              );
              
              await db.execute(sql`
                UPDATE containers 
                SET ${sql.join(setClauses, sql`, `)}, updated_at_original = NOW()
                WHERE id = ${containerId}
              `);
              
              console.log(`Updated existing container ${containerId}`);
            }
          }
        } catch (error) {
          console.error(`Error processing container ${containerId}:`, error);
        }
      } else if (resourceType === 'transport_event') {
        // Insert or update transport event
        try {
          const shipmentId = data.relationships?.shipment?.data?.id || null;
          
          // Extract event type and create readable description
          const eventType = attributes.event || attributes.event_type || 'unknown';
          const eventDescription = this.getEventDescription(eventType);
          
          await db.execute(sql`
            INSERT INTO container_events (
              id, container_id, shipment_id, event_type, description,
              location, timestamp, vessel_name, voyage_number, terminal,
              raw_data
            ) VALUES (
              ${data.id},
              ${containerId},
              ${shipmentId},
              ${eventType},
              ${eventDescription},
              ${attributes.location || ''},
              ${attributes.timestamp || null},
              ${attributes.vessel?.name || ''},
              ${attributes.vessel?.voyage_number || attributes.voyage_number || ''},
              ${attributes.terminal?.name || ''},
              ${JSON.stringify(attributes)}
            ) ON CONFLICT (id) DO UPDATE SET
              event_type = EXCLUDED.event_type,
              description = EXCLUDED.description,
              location = EXCLUDED.location,
              timestamp = EXCLUDED.timestamp,
              raw_data = EXCLUDED.raw_data
          `);
          
          console.log(`Processed transport event ${data.id}`);
        } catch (error) {
          console.error(`Error processing transport event ${data.id}:`, error);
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