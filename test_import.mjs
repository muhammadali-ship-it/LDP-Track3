#!/usr/bin/env node

import fetch from 'node-fetch';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { Pool } from '@neondatabase/serverless';
import ws from 'ws';
import { sql } from 'drizzle-orm';

// WebSocket configuration
import('ws').then(ws => {
  const WebSocket = ws.default;
  globalThis.WebSocket = WebSocket;
});

const API_KEY = process.env.TERMINAL49_API_KEY || '';
const API_BASE_URL = 'https://api.terminal49.com/v2';
const DATABASE_URL = process.env.DATABASE_URL || process.env.REPLIT_DB_URL;

if (!API_KEY) {
  console.error('Error: TERMINAL49_API_KEY environment variable is not set');
  process.exit(1);
}

if (!DATABASE_URL) {
  console.error('Error: DATABASE_URL environment variable is not set');
  process.exit(1);
}

// Create database connection
const pool = new Pool({ connectionString: DATABASE_URL });
const db = drizzle({ client: pool });

async function fetchAllShipments() {
  const shipments = [];
  const containersMap = new Map();
  let pageUrl = `${API_BASE_URL}/shipments?include=containers&page[size]=50`;
  let pageCount = 0;
  
  const headers = {
    'Content-Type': 'application/vnd.api+json',
    'Authorization': `Token ${API_KEY}`
  };

  while (pageUrl) {
    pageCount++;
    console.log(`Fetching shipments page ${pageCount}...`);
    
    try {
      const response = await fetch(pageUrl, { headers });
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`API Error Response:`, errorText);
        throw new Error(`API responded with status: ${response.status}`);
      }
      
      const data = await response.json();
      const pageShipments = data.data || [];
      shipments.push(...pageShipments);
      
      // Capture included containers data
      if (data.included) {
        const containers = data.included.filter(item => item.type === 'container');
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

async function importShipmentsToDatabase(data) {
  let shipmentsImported = 0;
  let containersImported = 0;
  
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
      // Insert or update shipment in the shipments table with correct fields
      await db.execute(sql`
        INSERT INTO shipments (
          id, mbl, tags, origin, destination, status, eta,
          vessel_name, voyage_number, customer_reference,
          created_at, updated_at
        ) VALUES (
          ${shipment.id},
          ${attributes.bill_of_lading_number || shipment.id},
          ${attributes.tags || null},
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
          tags = EXCLUDED.tags,
          origin = EXCLUDED.origin,
          destination = EXCLUDED.destination,
          status = EXCLUDED.status,
          eta = EXCLUDED.eta,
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

          // Insert or update container with all Terminal 49 fields using included data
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
              normalized_number, availability_known, holds_at_pod_terminal,
              fees_at_pod_terminal, is_actively_tracked
            ) VALUES (
              ${containerId},
              ${shipment.id},
              ${attributes.bill_of_lading_number || ''},
              ${containerAttrs.number || `CONT_${containerId.substring(0, 10)}`},
              ${attributes.customer_name || 'Unknown'},
              ${JSON.stringify(attributes.tags || [])},
              ${JSON.stringify(attributes.reference_numbers || [])},
              ${attributes.shipping_line_name || ''},
              ${attributes.shipping_line_scac || ''},
              ${attributes.port_of_lading_name || attributes.pol_port_name || ''},
              ${attributes.port_of_lading_locode || attributes.pol_port_locode || ''},
              ${attributes.pol_etd_at || null},
              ${attributes.pol_atd_at || null},
              ${attributes.port_of_discharge_name || attributes.pod_port_name || ''},
              ${attributes.port_of_discharge_locode || attributes.pod_port_locode || ''},
              ${attributes.pod_eta_at || containerAttrs.pod_eta_at || null},
              ${attributes.pod_ata_at || containerAttrs.pod_ata_at || null},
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
              availability_known = EXCLUDED.availability_known,
              holds_at_pod_terminal = EXCLUDED.holds_at_pod_terminal,
              fees_at_pod_terminal = EXCLUDED.fees_at_pod_terminal,
              is_actively_tracked = EXCLUDED.is_actively_tracked
          `);
          containersImported++;
        } catch (error) {
          console.error(`Error importing container ${containerId}:`, error);
        }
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
  const result = await db.execute(sql`
    SELECT status, COUNT(*) as count 
    FROM containers 
    GROUP BY status
  `);
  
  console.log('Container status breakdown:');
  for (const row of result.rows) {
    console.log(`  ${row.status}: ${row.count}`);
  }
  
  // Check shipments with origin/destination
  const shipmentsWithOrigin = await db.execute(sql`
    SELECT COUNT(*) as count 
    FROM shipments 
    WHERE origin IS NOT NULL AND origin != ''
  `);
  console.log(`\nShipments with origin data: ${shipmentsWithOrigin.rows[0].count}`);
  
  const shipmentsWithDestination = await db.execute(sql`
    SELECT COUNT(*) as count 
    FROM shipments 
    WHERE destination IS NOT NULL AND destination != ''
  `);
  console.log(`Shipments with destination data: ${shipmentsWithDestination.rows[0].count}`);
  
  return { shipmentsImported, containersImported };
}

async function main() {
  console.log('Terminal49 Import Test Script');
  console.log('==============================\n');
  
  try {
    // Fetch all data
    const data = await fetchAllShipments();
    
    // Import to database
    const result = await importShipmentsToDatabase(data);
    
    console.log('\nImport completed successfully!');
    
    // Close database connection
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('Fatal error during import:', error);
    await pool.end();
    process.exit(1);
  }
}

main();