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
    voyage_number?: string;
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
  relationships?: {
    vessel?: {
      data: { id: string; type: string };
    };
    terminal?: {
      data: { id: string; type: string };
    };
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

  // BOL prefix to canonical carrier mapping
  private readonly carrierMapping: { [prefix: string]: string } = {
    // COSCO Group
    'COSU': 'COSCO',
    'COSU6': 'COSCO',
    'CSCL': 'COSCO',
    'COSCL': 'COSCO',
    
    // OOCL Group
    'OOLU': 'OOCL',
    'OOCL': 'OOCL',
    
    // Evergreen Group
    'EMCU': 'Evergreen',
    'EVGR': 'Evergreen',
    'EGLV': 'Evergreen',
    
    // Maersk Group
    'MAEU': 'Maersk',
    'MAERSK': 'Maersk',
    'SEALAND': 'Maersk',
    'SAFM': 'Maersk',
    
    // MSC Group
    'MSCU': 'MSC',
    'MEDU': 'MSC',
    
    // CMA CGM Group
    'CMAU': 'CMA CGM',
    'CLDN': 'CMA CGM',
    'APLU': 'CMA CGM',
    
    // ONE Group (Ocean Network Express)
    'ONEY': 'ONE',
    'ONEU': 'ONE',
    
    // Yang Ming
    'YMLU': 'Yang Ming',
    'YMLM': 'Yang Ming',
    
    // Hapag-Lloyd
    'HLCU': 'Hapag-Lloyd',
    'HLBU': 'Hapag-Lloyd',
    
    // Hyundai Merchant Marine
    'HDMU': 'HMM',
    'HMMU': 'HMM',
    
    // ZIM
    'ZIMU': 'ZIM',
    'ZIMB': 'ZIM',
    
    // PIL
    'PILU': 'PIL',
    'PILB': 'PIL',
    
    // Wan Hai
    'WHLU': 'Wan Hai',
    'WHLC': 'Wan Hai',
    
    // IRISL
    'IRSL': 'IRISL',
    'IRISU': 'IRISL',
  };

  // SCAC to canonical carrier mapping (fallback)
  private readonly scacMapping: { [scac: string]: string } = {
    'COSU': 'COSCO',
    'OOIL': 'OOCL',
    'EGLV': 'Evergreen',
    'MAEU': 'Maersk',
    'MSCU': 'MSC',
    'CMDU': 'CMA CGM',
    'ONEY': 'ONE',
    'YMLU': 'Yang Ming',
    'HLCU': 'Hapag-Lloyd',
    'HDMU': 'HMM',
    'ZIMU': 'ZIM',
    'PILU': 'PIL',
    'WHLU': 'Wan Hai',
    'IRSL': 'IRISL',
  };

  /**
   * Normalize carrier name based on BOL number and SCAC code
   */
  private normalizeCarrier(shippingLineName: string | undefined, scacCode: string | undefined, bolNumber: string | undefined): string {
    // If we have a BOL number, try to extract the prefix
    if (bolNumber) {
      const bolUpper = bolNumber.toUpperCase();
      
      // Try exact prefix match (4-6 characters)
      for (const [prefix, carrier] of Object.entries(this.carrierMapping)) {
        if (bolUpper.startsWith(prefix)) {
          return carrier;
        }
      }
    }
    
    // Fallback to SCAC code mapping
    if (scacCode) {
      const scacUpper = scacCode.toUpperCase();
      if (this.scacMapping[scacUpper]) {
        return this.scacMapping[scacUpper];
      }
    }
    
    // Last resort: try to clean up the shipping line name
    if (shippingLineName) {
      const cleanName = shippingLineName.trim();
      
      // Handle common patterns
      if (cleanName.includes('COSCO')) return 'COSCO';
      if (cleanName.includes('OOCL')) return 'OOCL';
      if (cleanName.includes('Evergreen')) return 'Evergreen';
      if (cleanName.includes('Maersk')) return 'Maersk';
      if (cleanName.includes('MSC')) return 'MSC';
      if (cleanName.includes('CMA CGM')) return 'CMA CGM';
      if (cleanName.includes('Yang Ming')) return 'Yang Ming';
      if (cleanName.includes('Hapag')) return 'Hapag-Lloyd';
      if (cleanName.includes('HMM')) return 'HMM';
      if (cleanName.includes('ZIM')) return 'ZIM';
      if (cleanName.includes('ONE')) return 'ONE';
      
      return cleanName;
    }
    
    // Return empty string if nothing found
    return '';
  }

  /**
   * Infer port names and vessel information from transport events
   */
  private async inferPorts(containerId: string, shipmentAttrs: any): Promise<{ origin?: string; destination?: string; vessel_name?: string; voyage_number?: string }> {
    try {
      // Fetch transport events for this container
      const events = await this.fetchContainerEvents(containerId);
      
      let inferredOrigin = '';
      let inferredDestination = '';
      let vesselName = '';
      let voyageNumber = '';
      
      // Sort events by timestamp
      const sortedEvents = events.sort((a, b) => {
        const timeA = new Date(a.attributes?.timestamp || 0).getTime();
        const timeB = new Date(b.attributes?.timestamp || 0).getTime();
        return timeA - timeB;
      });
      
      // Try to get vessel information from any event that has vessel relationships
      for (const event of sortedEvents) {
        if (event.relationships?.vessel?.data?.id && !vesselName) {
          try {
            const vesselId = event.relationships.vessel.data.id;
            const vesselResponse = await fetch(`${API_BASE_URL}/vessels/${vesselId}`, { headers: this.headers });
            if (vesselResponse.ok) {
              const vesselData = await vesselResponse.json() as any;
              vesselName = vesselData.data?.attributes?.name || '';
              voyageNumber = vesselData.data?.attributes?.voyage_number || event.attributes?.voyage_number || '';
              console.log(`Found vessel: ${vesselName}, voyage: ${voyageNumber}`);
              break;
            }
          } catch (vesselError: any) {
            console.log(`Could not fetch vessel details: ${vesselError?.message || 'Unknown error'}`);
          }
        }
      }
      
      // Find origin from earliest vessel departure or loading events
      for (const event of sortedEvents) {
        const eventType = event.attributes?.event_type || '';
        const location = event.attributes?.location || '';
        
        if ((eventType.includes('vessel') && eventType.includes('depart')) ||
            (eventType.includes('load') && eventType.includes('vessel')) ||
            eventType.includes('vessel_loaded')) {
          if (location && !inferredOrigin) {
            inferredOrigin = location;
            break;
          }
        }
      }
      
      // Find destination from discharge, arrival, or ATA events
      for (const event of sortedEvents.reverse()) {
        const eventType = event.attributes?.event_type || '';
        const location = event.attributes?.location || '';
        
        if (eventType.includes('discharge') ||
            eventType.includes('arrival') ||
            eventType.includes('arrived') ||
            (eventType.includes('vessel') && eventType.includes('berth'))) {
          if (location && !inferredDestination) {
            inferredDestination = location;
            break;
          }
        }
      }
      
      return {
        origin: inferredOrigin || undefined,
        destination: inferredDestination || undefined,
        vessel_name: vesselName || undefined,
        voyage_number: voyageNumber || undefined
      };
    } catch (error) {
      console.log(`Could not infer ports for container ${containerId}:`, error);
      return {};
    }
  }

  /**
   * Extract reference numbers from tags - some reference numbers might be stored in tags
   */
  private extractReferenceFromTags(tags: string[]): string[] {
    const references: string[] = [];
    if (!tags) return references;
    
    for (const tag of tags) {
      // Look for numeric references that might be BOL or container references
      const numericMatch = tag.match(/\b\d{8,}\b/); // 8+ digits
      if (numericMatch) {
        references.push(numericMatch[0]);
      }
    }
    
    return references;
  }

  async fetchAllShipments(): Promise<{ shipments: Terminal49Shipment[], containers: Map<string, Terminal49Container> }> {
    const shipments: Terminal49Shipment[] = [];
    const containersMap = new Map<string, Terminal49Container>();
    let pageUrl: string | null = `${API_BASE_URL}/shipments?include=containers&page[size]=50`;
    let pageCount = 0;

    while (pageUrl) {
      pageCount++;
      console.log(`Fetching shipments page ${pageCount}...`);
      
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
        
        // Capture included containers data
        if (data.included) {
          const containers = data.included.filter((item: any) => item.type === 'container');
          console.log(`Page ${pageCount}: ${containers.length} containers included`);
          for (const container of containers) {
            containersMap.set(container.id, container);
          }
        }
        
        console.log(`Page ${pageCount}: ${pageShipments.length} shipments (total: ${shipments.length} shipments, ${containersMap.size} containers)`);
        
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

    console.log(`\nFetch complete: ${shipments.length} shipments, ${containersMap.size} containers`);
    return { shipments, containers: containersMap };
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

  async importShipmentsToDatabase(data: { shipments: Terminal49Shipment[], containers: Map<string, Terminal49Container> }): Promise<{ 
    shipmentsImported: number; 
    containersImported: number; 
    eventsImported: number; 
  }> {
    let shipmentsImported = 0;
    let containersImported = 0;
    let eventsImported = 0;
    
    const { shipments, containers: containersMap } = data;
    console.log(`\nStarting import of ${shipments.length} shipments with ${containersMap.size} containers...`);
    console.log('Progress: Processing shipments in batches...\n');
    
    let processedCount = 0;
    const startTime = Date.now();
    
    for (const shipment of shipments) {
      processedCount++;
      const attributes = shipment.attributes || {};
      const bol = attributes.bill_of_lading_number;
      
      // Progress logging every 50 shipments
      if (processedCount % 50 === 0) {
        const elapsed = Math.round((Date.now() - startTime) / 1000);
        console.log(`Progress: ${processedCount}/${shipments.length} shipments (${elapsed}s elapsed)`);
      }
      
      try {
        // Convert tags to proper PostgreSQL array format
        let tagsArray: string[] = [];
        if (attributes.tags) {
          if (Array.isArray(attributes.tags)) {
            tagsArray = attributes.tags.map((tag: any) => String(tag));
          } else if (typeof attributes.tags === 'object') {
            // If it's an object, try to extract values or convert to string
            tagsArray = Object.values(attributes.tags).map((tag: any) => String(tag));
          } else {
            tagsArray = [String(attributes.tags)];
          }
        }

        // Format tags as PostgreSQL array literal
        const tagsLiteral = tagsArray.length > 0 
          ? `ARRAY[${tagsArray.map(tag => `'${tag.replace(/'/g, "''")}'`).join(',')}]`
          : 'ARRAY[]::text[]';

        // Format reference numbers as PostgreSQL array literal
        let referenceNumbersArray: string[] = [];
        if (attributes.reference_numbers && Array.isArray(attributes.reference_numbers)) {
          referenceNumbersArray = attributes.reference_numbers
            .filter((ref: any) => ref && String(ref).trim().length > 0)
            .map((ref: any) => String(ref).trim());
        }
        const referenceNumbersLiteral = referenceNumbersArray.length > 0
          ? `ARRAY[${referenceNumbersArray.map(ref => `'${ref.replace(/'/g, "''")}'`).join(',')}]`
          : 'ARRAY[]::text[]';

        // Insert or update shipment in the shipments table with correct fields
        await db.execute(sql`
          INSERT INTO shipments (
            id, mbl, tags, reference_numbers, origin, destination, status, eta,
            vessel_name, voyage_number, customer_reference,
            created_at, updated_at
          ) VALUES (
            ${shipment.id},
            ${attributes.bill_of_lading_number || shipment.id},
            ${sql.raw(tagsLiteral)},
            ${sql.raw(referenceNumbersLiteral)},
            ${attributes.port_of_lading_name || attributes.pol_port_name || ''},
            ${attributes.port_of_discharge_name || attributes.pod_port_name || ''},
            ${attributes.status || 'active'},
            ${attributes.pod_eta_at || null},
            ${attributes.vessel?.name || ''},
            ${attributes.voyage_number || ''},
            ${attributes.reference_numbers?.[0] || ''},
            NOW(),
            NOW()
          ) ON CONFLICT (id) DO UPDATE SET
            mbl = EXCLUDED.mbl,
            tags = ${sql.raw(tagsLiteral)},
            reference_numbers = ${sql.raw(referenceNumbersLiteral)},
            origin = EXCLUDED.origin,
            destination = EXCLUDED.destination,
            status = EXCLUDED.status,
            eta = EXCLUDED.eta,
            vessel_name = EXCLUDED.vessel_name,
            voyage_number = EXCLUDED.voyage_number,
            customer_reference = EXCLUDED.customer_reference,
            updated_at = NOW()
        `);
        shipmentsImported++;
      } catch (error) {
        console.error(`Error importing shipment ${shipment.id}:`, error);
      }

      // Get container IDs from relationships
      const containerIds = shipment.relationships?.containers?.data || [];
      
      for (const containerRef of containerIds) {
        const containerId = containerRef.id;
        
        // Use container data from the included map instead of making API call
        const containerData = containersMap.get(containerId);
        
        if (containerData) {
          const containerAttrs = containerData.attributes || {};
          
          try {
            // Determine the correct status based on container attributes
            let containerStatus = 'active';
            if (containerAttrs.pod_full_out_at || containerAttrs.final_destination_full_out_at) {
              containerStatus = 'delivered';
            } else if (containerAttrs.empty_terminated_at) {
              containerStatus = 'empty_terminated';
            } else if (containerAttrs.pol_atd_at && !containerAttrs.pod_ata_at) {
              containerStatus = 'in_transit';
            } else if (containerAttrs.pod_ata_at && !containerAttrs.pod_full_out_at) {
              containerStatus = 'at_pod';
            } else if (containerAttrs.available_for_pickup) {
              containerStatus = 'available';
            }

            // Normalize carrier name using container-level attributes first, fallback to shipment-level
            const containerScac = containerAttrs.shipping_line_scac || attributes.shipping_line_scac;
            const containerShippingLine = containerAttrs.shipping_line_name || attributes.shipping_line_name;
            const normalizedCarrier = this.normalizeCarrier(
              containerShippingLine,
              containerScac,
              attributes.bill_of_lading_number
            );
            
            // Extract vessel and voyage information from container attributes
            const vesselName = containerAttrs.pod_vessel_name || containerAttrs.vessel?.name || attributes.vessel?.name || '';
            const voyageNumber = containerAttrs.pod_voyage_number || containerAttrs.vessel?.voyage_number || attributes.voyage_number || '';

            // Get base origin/destination from shipment attributes
            let polPortName = attributes.port_of_lading_name || attributes.pol_port_name || '';
            let podPortName = attributes.port_of_discharge_name || attributes.pod_port_name || '';

            // Try to get vessel information and missing ports from transport events
            let vesselNameFromEvents = vesselName;
            let voyageNumberFromEvents = voyageNumber;
            
            if ((!polPortName || !podPortName || !vesselName || !voyageNumber)) {
              try {
                const inferredData = await this.inferPorts(containerId, attributes);
                if (inferredData.origin && !polPortName) {
                  polPortName = inferredData.origin;
                }
                if (inferredData.destination && !podPortName) {
                  podPortName = inferredData.destination;
                }
                if (inferredData.vessel_name && !vesselNameFromEvents) {
                  vesselNameFromEvents = inferredData.vessel_name;
                }
                if (inferredData.voyage_number && !voyageNumberFromEvents) {
                  voyageNumberFromEvents = inferredData.voyage_number;
                }
              } catch (error) {
                console.log(`Failed to infer data for container ${containerId}:`, error);
              }
            }

            // Extract reference numbers from shipment reference_numbers (primary source)
            let referenceNumbers: string[] = [];
            if (attributes.reference_numbers && Array.isArray(attributes.reference_numbers)) {
              referenceNumbers = attributes.reference_numbers.filter(ref => ref && ref.trim().length > 0);
            }
            
            // Also extract from container ref_numbers if available
            if (containerAttrs.ref_numbers && Array.isArray(containerAttrs.ref_numbers)) {
              const containerRefs = containerAttrs.ref_numbers.filter((ref: any) => ref && String(ref).trim().length > 0);
              referenceNumbers = [...referenceNumbers, ...containerRefs.map((ref: any) => String(ref))];
            }
            
            // Remove duplicates and ensure all are strings
            referenceNumbers = Array.from(new Set(referenceNumbers.map(ref => String(ref).trim()))).filter(ref => ref.length > 0);
            
            // Also try to extract from tags if ref_numbers is still empty
            if (referenceNumbers.length === 0 && attributes.tags) {
              const tagsArray = Array.isArray(attributes.tags) ? attributes.tags : [];
              const extractedRefs = this.extractReferenceFromTags(tagsArray);
              referenceNumbers = extractedRefs;
            }

            // Insert or update container with all Terminal 49 fields using included data
            await db.execute(sql`
              INSERT INTO containers (
                id, shipment_id, bol_number, container_number, 
                customer_name, tags, ref_numbers, shipping_line_name, shipping_line_scac,
                pol_port_name, pol_port_locode, pol_etd_at, pol_atd_at,
                pod_port_name, pod_port_locode, pod_eta_at, pod_ata_at,
                pod_vessel_name, pod_voyage_number,
                destination_name, destination_locode, destination_eta_at, destination_ata_at,
                status, equipment_type, available_for_pickup,
                last_free_day_on, pickup_appointment_at, pod_discharged_at,
                pod_full_out_at, empty_terminated_at,
                normalized_number, availability_known, holds_at_pod_terminal,
                fees_at_pod_terminal, is_actively_tracked
              ) VALUES (
                ${containerId},
                ${shipment.id},
                ${attributes.bill_of_lading_number || ''},
                ${containerAttrs.number || `CONT_${containerId.substring(0, 10)}`},
                ${attributes.customer_name || 'Unknown'},
                ${JSON.stringify(attributes.tags || [])},
                ${JSON.stringify(referenceNumbers)},
                ${normalizedCarrier},
                ${containerScac || ''},
                ${polPortName},
                ${attributes.port_of_lading_locode || attributes.pol_port_locode || ''},
                ${attributes.pol_etd_at || null},
                ${attributes.pol_atd_at || null},
                ${podPortName},
                ${attributes.port_of_discharge_locode || attributes.pod_port_locode || ''},
                ${attributes.pod_eta_at || containerAttrs.pod_eta_at || null},
                ${attributes.pod_ata_at || containerAttrs.pod_ata_at || null},
                ${vesselNameFromEvents},
                ${voyageNumberFromEvents},
                ${attributes.destination_name || ''},
                ${attributes.destination_locode || ''},
                ${attributes.destination_eta_at || null},
                ${attributes.destination_ata_at || null},
                ${containerStatus},
                ${containerAttrs.equipment_type || containerAttrs.size_type || '40HC'},
                ${containerAttrs.available_for_pickup || false},
                ${containerAttrs.last_free_day_on || null},
                ${containerAttrs.pickup_appointment_at || null},
                ${containerAttrs.pod_discharged_at || null},
                ${containerAttrs.pod_full_out_at || null},
                ${containerAttrs.empty_terminated_at || null},
                ${attributes.bill_of_lading_number || ''},
                ${containerAttrs.availability_known || false},
                ${JSON.stringify(containerAttrs.holds_at_pod_terminal || [])},
                ${JSON.stringify(containerAttrs.fees_at_pod_terminal || [])},
                ${containerAttrs.is_actively_tracked || false}
              ) ON CONFLICT (id) DO UPDATE SET
                container_number = EXCLUDED.container_number,
                ref_numbers = EXCLUDED.ref_numbers,
                shipping_line_name = EXCLUDED.shipping_line_name,
                shipping_line_scac = EXCLUDED.shipping_line_scac,
                pol_port_name = EXCLUDED.pol_port_name,
                pod_port_name = EXCLUDED.pod_port_name,
                status = EXCLUDED.status,
                pod_eta_at = EXCLUDED.pod_eta_at,
                pod_ata_at = EXCLUDED.pod_ata_at,
                pod_vessel_name = EXCLUDED.pod_vessel_name,
                pod_voyage_number = EXCLUDED.pod_voyage_number,
                destination_eta_at = EXCLUDED.destination_eta_at,
                destination_ata_at = EXCLUDED.destination_ata_at,
                available_for_pickup = EXCLUDED.available_for_pickup,
                last_free_day_on = EXCLUDED.last_free_day_on,
                pickup_appointment_at = EXCLUDED.pickup_appointment_at,
                pod_discharged_at = EXCLUDED.pod_discharged_at,
                pod_full_out_at = EXCLUDED.pod_full_out_at,
                empty_terminated_at = EXCLUDED.empty_terminated_at,
                availability_known = EXCLUDED.availability_known,
                holds_at_pod_terminal = EXCLUDED.holds_at_pod_terminal,
                fees_at_pod_terminal = EXCLUDED.fees_at_pod_terminal,
                is_actively_tracked = EXCLUDED.is_actively_tracked
            `);
            containersImported++;
          } catch (error) {
            console.error(`Error importing container ${containerId}:`, error);
          }
          // Skip fetching events for now - can be done in a separate batch if needed
          // This greatly speeds up the initial import
        } else {
          // Container not in included data - mark for later fetch if needed
          console.log(`Container ${containerId} not in included data - skipping`);
        }
      }
    }
    
    const totalTime = Math.round((Date.now() - startTime) / 1000);
    console.log(`\n===== Import Summary =====`);
    console.log(`Shipments imported: ${shipmentsImported}`);
    console.log(`Containers imported: ${containersImported}`);
    console.log(`Total time: ${totalTime} seconds`);
    console.log(`Average: ${Math.round(totalTime / shipments.length * 1000)}ms per shipment`);
    console.log(`==========================\n`);
    
    // Show status breakdown
    const statusCounts = await this.getStatusCounts();
    console.log('Container status breakdown:');
    for (const [status, count] of Object.entries(statusCounts)) {
      console.log(`  ${status}: ${count}`);
    }
    
    return { shipmentsImported, containersImported, eventsImported };
  }

  private async getStatusCounts(): Promise<{ [status: string]: number }> {
    try {
      const result = await db.execute(sql`
        SELECT status, COUNT(*) as count 
        FROM containers 
        GROUP BY status
      `);
      
      const counts: { [status: string]: number } = {};
      for (const row of result.rows) {
        counts[row.status as string] = parseInt(row.count as string, 10);
      }
      return counts;
    } catch (error) {
      console.error('Error getting status counts:', error);
      return {};
    }
  }

  getEventDescription(eventType: string): string {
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
          
          if (existingResult.rows.length === 0) {
            // Insert new container - use API data if available, otherwise webhook data
            const containerAttrs = containerDetails?.attributes || {};
            
            await db.execute(sql`
              INSERT INTO containers (
                id, shipment_id, container_number, 
                customer_name, tags, shipping_line_name,
                status, equipment_type, available_for_pickup,
                last_free_day_on, pickup_appointment_at, pod_discharged_at,
                pod_full_out_at, empty_terminated_at, pod_eta_at, pod_ata_at
              ) VALUES (
                ${containerId},
                ${shipmentId},
                ${containerAttrs.container_number || containerAttrs.number || attributes.container_number || attributes.number || `CONT_${containerId.substring(0, 10)}`},
                ${containerAttrs.customer_name || attributes.customer_name || 'Unknown'},
                ${JSON.stringify(containerAttrs.tags || attributes.tags || [])},
                ${containerAttrs.shipping_line_name || attributes.shipping_line_name || ''},
                ${containerAttrs.status || attributes.status || 'active'},
                ${containerAttrs.equipment_type || containerAttrs.size_type || attributes.equipment_type || '40HC'},
                ${containerAttrs.available_for_pickup !== undefined ? containerAttrs.available_for_pickup : (attributes.available_for_pickup !== undefined ? attributes.available_for_pickup : false)},
                ${containerAttrs.last_free_day_on || attributes.last_free_day_on || null},
                ${containerAttrs.pickup_appointment_at || attributes.pickup_appointment_at || null},
                ${containerAttrs.pod_discharged_at || attributes.pod_discharged_at || null},
                ${containerAttrs.pod_full_out_at || attributes.pod_full_out_at || null},
                ${containerAttrs.empty_terminated_at || attributes.empty_terminated_at || null},
                ${containerAttrs.pod_eta_at || attributes.pod_eta_at || null},
                ${containerAttrs.pod_ata_at || attributes.pod_ata_at || null}
              )
            `);
            
            const sourceInfo = containerDetails ? 'from API' : 'from webhook data';
            console.log(`Inserted new container ${containerId} (${containerAttrs.container_number || containerAttrs.number || attributes.container_number || attributes.number}) ${sourceInfo}`);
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
            
            // Update equipment_type (container size/type)
            if (attributes.equipment_type !== undefined) {
              updates.equipment_type = attributes.equipment_type;
            } else if (attributes.size_type !== undefined) {
              updates.equipment_type = attributes.size_type;
            } else if (attributes.container_size !== undefined) {
              updates.equipment_type = attributes.container_size;
            }
            
            // Handle holds_at_pod_terminal - store as JSON text
            if (attributes.holds_at_pod_terminal !== undefined) {
              updates.holds_at_pod_terminal = JSON.stringify(attributes.holds_at_pod_terminal || []);
              console.log(`Updated holds for container ${containerId}:`, attributes.holds_at_pod_terminal);
            }
            // Handle fees_at_pod_terminal - store as JSON text
            if (attributes.fees_at_pod_terminal !== undefined) {
              updates.fees_at_pod_terminal = JSON.stringify(attributes.fees_at_pod_terminal || []);
            }
            
            // If this webhook includes vessel_status from latest transport event
            if (attributes.vessel_status !== undefined) {
              updates.status = attributes.vessel_status;
            }
            
            if (Object.keys(updates).length > 0) {
              // Build dynamic update query
              const setClauses = Object.entries(updates).map(([key, value]) => 
                sql`${sql.identifier(key)} = ${value}`
              );
              
              await db.execute(sql`
                UPDATE containers 
                SET ${sql.join(setClauses, sql`, `)}
                WHERE id = ${containerId}
              `);
              
              console.log(`Updated existing container ${containerId} with ${Object.keys(updates).length} fields`);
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
          
          // Also update container status based on transport event if applicable
          if (containerId) {
            let vesselStatus = null;
            
            // Map transport event types to vessel status
            if (eventType.includes('vessel_loaded') || eventType.includes('loaded_on_vessel')) {
              vesselStatus = 'On Vessel';
            } else if (eventType.includes('vessel_departed')) {
              vesselStatus = 'In Transit';
            } else if (eventType.includes('vessel_arrived')) {
              vesselStatus = 'Arrived at Port';
            } else if (eventType.includes('discharged')) {
              vesselStatus = 'Discharged';
            } else if (eventType.includes('available_for_pickup')) {
              vesselStatus = 'Available for Pickup';
            } else if (eventType.includes('full_out') || eventType.includes('gated_out')) {
              vesselStatus = 'Picked Up';
            } else if (eventType.includes('delivered')) {
              vesselStatus = 'Delivered';
            }
            
            if (vesselStatus) {
              await db.execute(sql`
                UPDATE containers 
                SET status = ${vesselStatus}
                WHERE id = ${containerId}
              `);
              console.log(`Updated container ${containerId} status to: ${vesselStatus}`);
            }
          }
          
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

  /**
   * Refresh container data for ALL shipments from Terminal49 API
   * Fetches latest data including ETA, LFD, holds, etc. for all containers in the database
   * @returns Summary of the refresh operation
   */
  async refreshAllShipmentsData(): Promise<{ 
    shipmentsProcessed: number; 
    containersUpdated: number; 
    errors: string[];
    message: string;
  }> {
    console.log(`Starting full refresh of all shipments data from Terminal49 API...`);
    const startTime = Date.now();
    
    try {
      // Get all unique shipment IDs from the database
      const shipmentsResult = await db.execute(sql`
        SELECT DISTINCT shipment_id FROM containers 
        WHERE shipment_id IS NOT NULL
        ORDER BY shipment_id
      `);
      
      const totalShipments = shipmentsResult.rows.length;
      console.log(`Found ${totalShipments} unique shipments to refresh`);
      
      if (totalShipments === 0) {
        return {
          shipmentsProcessed: 0,
          containersUpdated: 0,
          errors: [],
          message: 'No shipments found in database to refresh'
        };
      }
      
      let shipmentsProcessed = 0;
      let totalContainersUpdated = 0;
      const errors: string[] = [];
      
      // Process shipments in batches to handle rate limits
      const BATCH_SIZE = 10;
      const DELAY_BETWEEN_BATCHES = 2000; // 2 seconds between batches
      const DELAY_BETWEEN_CONTAINERS = 200; // 200ms between container API calls
      
      for (let i = 0; i < totalShipments; i += BATCH_SIZE) {
        const batch = shipmentsResult.rows.slice(i, Math.min(i + BATCH_SIZE, totalShipments));
        console.log(`Processing batch ${Math.floor(i/BATCH_SIZE) + 1}/${Math.ceil(totalShipments/BATCH_SIZE)} (shipments ${i+1}-${Math.min(i+BATCH_SIZE, totalShipments)})`);
        
        for (const shipmentRow of batch) {
          const shipmentId = (shipmentRow as any).shipment_id;
          shipmentsProcessed++;
          
          try {
            // Get all containers for this shipment
            const containersResult = await db.execute(sql`
              SELECT id, container_number FROM containers 
              WHERE shipment_id = ${shipmentId}
            `);
            
            const containers = containersResult.rows;
            console.log(`  Shipment ${shipmentId}: refreshing ${containers.length} containers`);
            
            for (const container of containers) {
              const containerId = (container as any).id;
              const containerNumber = (container as any).container_number;
              
              try {
                // Fetch full container details from Terminal49 API
                const containerData = await this.fetchContainer(containerId);
                
                if (containerData && containerData.attributes) {
                  const attributes = containerData.attributes;
                  
                  // Determine container status based on attributes
                  let containerStatus = 'active';
                  if (attributes.pod_full_out_at || attributes.final_destination_full_out_at) {
                    containerStatus = 'delivered';
                  } else if (attributes.empty_terminated_at) {
                    containerStatus = 'empty_terminated';
                  } else if (attributes.pol_atd_at && !attributes.pod_ata_at) {
                    containerStatus = 'in_transit';
                  } else if (attributes.pod_ata_at && !attributes.pod_full_out_at) {
                    containerStatus = 'at_pod';
                  } else if (attributes.available_for_pickup) {
                    containerStatus = 'available';
                  }
                  
                  // Update container with all available fields
                  await db.execute(sql`
                    UPDATE containers SET
                      status = ${containerStatus},
                      pod_eta_at = ${attributes.pod_eta_at || null},
                      pod_ata_at = ${attributes.pod_ata_at || null},
                      destination_eta_at = ${attributes.destination_eta_at || null},
                      destination_ata_at = ${attributes.destination_ata_at || null},
                      pod_discharged_at = ${attributes.pod_discharged_at || null},
                      pod_full_out_at = ${attributes.pod_full_out_at || null},
                      final_destination_full_out_at = ${attributes.final_destination_full_out_at || null},
                      available_for_pickup = ${attributes.available_for_pickup || false},
                      availability_known = ${attributes.availability_known || false},
                      last_free_day_on = ${attributes.last_free_day_on || null},
                      pickup_appointment_at = ${attributes.pickup_appointment_at || null},
                      empty_terminated_at = ${attributes.empty_terminated_at || null},
                      holds_at_pod_terminal = ${JSON.stringify(attributes.holds_at_pod_terminal || [])},
                      fees_at_pod_terminal = ${JSON.stringify(attributes.fees_at_pod_terminal || [])},
                      equipment_type = ${attributes.equipment_type || attributes.size_type || attributes.equipment_type || 'unknown'},
                      is_actively_tracked = ${attributes.is_actively_tracked || false}
                    WHERE id = ${containerId}
                  `);
                  
                  totalContainersUpdated++;
                  
                  // Fetch and insert container events (THIS WAS MISSING!)
                  try {
                    const events = await this.fetchContainerEvents(containerId);
                    
                    for (const event of events) {
                      try {
                        const eventAttributes = event.attributes || {};
                        const eventId = event.id;
                        
                        // Extract event details
                        const eventType = eventAttributes.event || event.type || 'unknown';
                        const description = eventAttributes.description || eventAttributes.event || 'No description';
                        const location = eventAttributes.location || eventAttributes.port?.name || eventAttributes.port?.code || eventAttributes.terminal?.name || 'Unknown';
                        const timestamp = eventAttributes.timestamp || eventAttributes.datetime || new Date().toISOString();
                        
                        // Insert event into database (ON CONFLICT DO NOTHING to avoid duplicates)
                        await db.execute(sql`
                          INSERT INTO container_events (
                            id, container_id, shipment_id, event_type, description, 
                            location, timestamp, vessel_name, voyage_number, terminal, raw_data
                          ) VALUES (
                            ${eventId},
                            ${containerId},
                            ${shipmentId},
                            ${eventType},
                            ${description},
                            ${location},
                            ${timestamp},
                            ${eventAttributes.vessel?.name || eventAttributes.vessel_name || null},
                            ${eventAttributes.voyage?.number || eventAttributes.voyage_number || null},
                            ${eventAttributes.terminal?.name || eventAttributes.terminal_name || null},
                            ${JSON.stringify(event)}
                          ) ON CONFLICT (id) DO NOTHING
                        `);
                      } catch (eventError) {
                        console.error(`      Error inserting event ${event.id}:`, eventError);
                      }
                    }
                    
                    if (events.length > 0) {
                      console.log(`      ✓ Inserted ${events.length} events for ${containerNumber}`);
                    }
                  } catch (eventError) {
                    console.error(`      Error fetching events for ${containerNumber}:`, eventError);
                  }
                  
                  // Log significant data found
                  const significantData = [];
                  if (attributes.pod_eta_at) significantData.push('ETA');
                  if (attributes.last_free_day_on) significantData.push('LFD');
                  if (attributes.holds_at_pod_terminal && Array.isArray(attributes.holds_at_pod_terminal) && attributes.holds_at_pod_terminal.length > 0) significantData.push('HOLDS');
                  if (attributes.available_for_pickup) significantData.push('AVAILABLE');
                  if (attributes.pickup_appointment_at) significantData.push('APPT');
                  
                  if (significantData.length > 0) {
                    console.log(`    ✓ ${containerNumber}: Updated with ${significantData.join(', ')}`);
                  }
                } else {
                  console.log(`    ✗ ${containerNumber}: No data returned from API`);
                  errors.push(`Container ${containerId}: No data from API`);
                }
                
                // Delay between container API calls to avoid rate limiting
                await new Promise(resolve => setTimeout(resolve, DELAY_BETWEEN_CONTAINERS));
                
              } catch (containerError) {
                const errorMsg = `Container ${containerId}: ${containerError}`;
                console.error(`    ✗ ${containerNumber}: ${containerError}`);
                errors.push(errorMsg);
              }
            }
            
            // Progress update
            if (shipmentsProcessed % 10 === 0) {
              const elapsed = Math.round((Date.now() - startTime) / 1000);
              console.log(`Progress: ${shipmentsProcessed}/${totalShipments} shipments processed (${elapsed}s elapsed)`);
            }
            
          } catch (shipmentError) {
            const errorMsg = `Shipment ${shipmentId}: ${shipmentError}`;
            console.error(`  Error processing shipment: ${shipmentError}`);
            errors.push(errorMsg);
          }
        }
        
        // Delay between batches to avoid rate limiting
        if (i + BATCH_SIZE < totalShipments) {
          console.log(`  Waiting ${DELAY_BETWEEN_BATCHES/1000}s before next batch...`);
          await new Promise(resolve => setTimeout(resolve, DELAY_BETWEEN_BATCHES));
        }
      }
      
      // Get final statistics
      const statsResult = await db.execute(sql`
        SELECT 
          COUNT(*) as total_containers,
          COUNT(CASE WHEN pod_eta_at IS NOT NULL THEN 1 END) as with_eta,
          COUNT(CASE WHEN last_free_day_on IS NOT NULL THEN 1 END) as with_lfd,
          COUNT(CASE WHEN holds_at_pod_terminal != '[]' AND holds_at_pod_terminal IS NOT NULL THEN 1 END) as with_holds,
          COUNT(CASE WHEN available_for_pickup = true THEN 1 END) as available_for_pickup,
          COUNT(CASE WHEN pickup_appointment_at IS NOT NULL THEN 1 END) as with_appointment
        FROM containers
      `);
      
      const stats = statsResult.rows[0] as any;
      const totalTime = Math.round((Date.now() - startTime) / 1000);
      
      const message = `
Refresh completed in ${totalTime} seconds:
- Shipments processed: ${shipmentsProcessed}/${totalShipments}
- Containers updated: ${totalContainersUpdated}
- Errors encountered: ${errors.length}

Current database statistics:
- Total containers: ${stats.total_containers}
- With ETA: ${stats.with_eta}
- With LFD: ${stats.with_lfd}
- With holds: ${stats.with_holds}
- Available for pickup: ${stats.available_for_pickup}
- With pickup appointment: ${stats.with_appointment}
`.trim();
      
      console.log('\n' + message);
      
      return {
        shipmentsProcessed,
        containersUpdated: totalContainersUpdated,
        errors: errors.slice(0, 10), // Return first 10 errors to avoid huge responses
        message
      };
      
    } catch (error) {
      console.error('Error in refreshAllShipmentsData:', error);
      throw new Error(`Failed to refresh all shipments: ${error}`);
    }
  }

  /**
   * Refresh container data for a specific shipment/MBL from Terminal49 API
   * @param mbl - The Bill of Lading number
   * @returns Number of containers updated
   */
  async refreshShipmentContainers(mbl: string): Promise<{ containersUpdated: number; message: string }> {
    console.log(`Refreshing containers for MBL: ${mbl}`);
    
    try {
      // First, find all containers with this BOL number
      const existingContainers = await db.execute(sql`
        SELECT id, shipment_id FROM containers WHERE bol_number = ${mbl}
      `);
      
      if (existingContainers.rows.length === 0) {
        return { containersUpdated: 0, message: `No containers found for MBL ${mbl}` };
      }
      
      let updatedCount = 0;
      const errors: string[] = [];
      
      // Fetch latest data for each container from Terminal49 API
      for (const container of existingContainers.rows) {
        const containerId = (container as any).id;
        
        try {
          // Fetch full container details including holds
          const containerData = await this.fetchContainer(containerId);
          
          if (containerData) {
            const attributes = containerData.attributes || {};
            
            // Update the container with latest data, especially holds
            const updateResult = await db.execute(sql`
              UPDATE containers SET
                status = ${attributes.status || 'active'},
                pod_eta_at = ${attributes.pod_eta_at || null},
                pod_ata_at = ${attributes.pod_ata_at || null},
                pod_discharged_at = ${attributes.pod_discharged_at || null},
                pod_full_out_at = ${attributes.pod_full_out_at || null},
                available_for_pickup = ${attributes.available_for_pickup || false},
                last_free_day_on = ${attributes.last_free_day_on || null},
                pickup_appointment_at = ${attributes.pickup_appointment_at || null},
                empty_terminated_at = ${attributes.empty_terminated_at || null},
                holds_at_pod_terminal = ${JSON.stringify(attributes.holds_at_pod_terminal || [])},
                fees_at_pod_terminal = ${JSON.stringify(attributes.fees_at_pod_terminal || [])},
                equipment_type = ${attributes.equipment_type || attributes.size_type || 'unknown'}
              WHERE id = ${containerId}
            `);
            
            updatedCount++;
            console.log(`Updated container ${containerId} with latest data including holds`);
          } else {
            errors.push(`Failed to fetch data for container ${containerId}`);
          }
          
          // Small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
          console.error(`Error updating container ${containerId}:`, error);
          errors.push(`Error updating container ${containerId}: ${error}`);
        }
      }
      
      const message = errors.length > 0 
        ? `Updated ${updatedCount}/${existingContainers.rows.length} containers. Errors: ${errors.join('; ')}`
        : `Successfully updated ${updatedCount} containers for MBL ${mbl}`;
      
      return { containersUpdated: updatedCount, message };
    } catch (error) {
      console.error(`Error refreshing containers for MBL ${mbl}:`, error);
      throw new Error(`Failed to refresh containers: ${error}`);
    }
  }
}

export const terminal49Client = new Terminal49Client();