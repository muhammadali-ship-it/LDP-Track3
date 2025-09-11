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

async function fetchShipmentsSmall() {
  const shipments = [];
  const containersMap = new Map();
  const pageUrl = `${API_BASE_URL}/shipments?include=containers&page[size]=10`; // Only fetch 10 shipments
  
  const headers = {
    'Content-Type': 'application/vnd.api+json',
    'Authorization': `Token ${API_KEY}`
  };

  console.log('Fetching 10 shipments for testing...');
  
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
      console.log(`Found ${containers.length} containers in included data`);
      for (const container of containers) {
        containersMap.set(container.id, container);
      }
    }
    
    console.log(`Fetched: ${shipments.length} shipments, ${containersMap.size} containers\n`);
  } catch (error) {
    console.error(`Error fetching shipments:`, error);
  }

  return { shipments, containers: containersMap };
}

async function testImportSingleShipment(shipment, containersMap) {
  console.log(`\nProcessing shipment: ${shipment.id}`);
  const attributes = shipment.attributes || {};
  console.log(`  BOL: ${attributes.bill_of_lading_number || 'N/A'}`);
  console.log(`  Origin: ${attributes.port_of_lading_name || attributes.pol_port_name || 'N/A'}`);
  console.log(`  Destination: ${attributes.port_of_discharge_name || attributes.pod_port_name || 'N/A'}`);
  
  // Process containers
  const containerIds = shipment.relationships?.containers?.data || [];
  console.log(`  Containers: ${containerIds.length}`);
  
  let processedContainers = 0;
  let missingContainers = 0;
  
  for (const containerRef of containerIds) {
    const containerId = containerRef.id;
    const containerData = containersMap.get(containerId);
    
    if (containerData) {
      const containerAttrs = containerData.attributes || {};
      console.log(`    - Container ${containerAttrs.number || containerId.substring(0, 10)}`);
      console.log(`      Status fields: pol_atd_at=${!!containerAttrs.pol_atd_at}, pod_ata_at=${!!containerAttrs.pod_ata_at}, pod_full_out_at=${!!containerAttrs.pod_full_out_at}`);
      
      // Determine status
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
      
      console.log(`      Determined status: ${containerStatus}`);
      processedContainers++;
    } else {
      console.log(`    - Container ${containerId} NOT in included data`);
      missingContainers++;
    }
  }
  
  console.log(`  Summary: ${processedContainers} processed, ${missingContainers} missing`);
  return { processedContainers, missingContainers };
}

async function main() {
  console.log('Terminal49 Small Import Test');
  console.log('==============================\n');
  
  try {
    // Fetch small batch of data
    const data = await fetchShipmentsSmall();
    
    // Test processing each shipment
    let totalProcessed = 0;
    let totalMissing = 0;
    
    for (const shipment of data.shipments) {
      const result = await testImportSingleShipment(shipment, data.containers);
      totalProcessed += result.processedContainers;
      totalMissing += result.missingContainers;
    }
    
    console.log('\n==============================');
    console.log('Test Summary:');
    console.log(`Shipments: ${data.shipments.length}`);
    console.log(`Containers in included data: ${data.containers.size}`);
    console.log(`Containers processed: ${totalProcessed}`);
    console.log(`Containers missing: ${totalMissing}`);
    console.log('==============================\n');
    
    // Close database connection
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('Fatal error during test:', error);
    await pool.end();
    process.exit(1);
  }
}

main();