import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import { db } from './db.js';
import { eq } from 'drizzle-orm';

interface ShipmentData {
  id: string;
  bol_number: string;
  shipper_name: string;
  consignee_name: string;
  origin_country: string;
  destination_country: string;
  containers: string;
  container_ids: string;
  status: string;
  eta?: string;
  last_updated: string;
}

// Create shipments table schema if it doesn't exist
const createShipmentsTable = async () => {
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS shipments (
        id VARCHAR(255) PRIMARY KEY,
        bol_number VARCHAR(255),
        shipper_name VARCHAR(255),
        consignee_name VARCHAR(255),
        origin_country VARCHAR(255),
        destination_country VARCHAR(255),
        containers VARCHAR(255),
        container_ids TEXT,
        status VARCHAR(100),
        eta VARCHAR(255),
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } catch (error) {
    console.error('Error creating shipments table:', error);
  }
};

export async function syncCsvToDatabase(): Promise<void> {
  await createShipmentsTable();

  try {
    const csvFilePath = path.join(process.cwd(), 'shipments_data_20250905_204751.csv');

    if (!fs.existsSync(csvFilePath)) {
      console.log('CSV file not found for sync');
      return;
    }

    const csvContent = fs.readFileSync(csvFilePath, 'utf-8');
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
    });

    console.log(`Syncing ${records.length} shipments to database...`);

    for (const record of records) {
      const shipmentData = {
        id: record.id || `shipment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        bol_number: record.bol_number || '',
        shipper_name: record.shipper_name || '',
        consignee_name: record.consignee_name || '',
        origin_country: record.origin_country || '',
        destination_country: record.destination_country || '',
        containers: record.containers || '0',
        container_ids: record.container_ids || '[]',
        status: record.status || 'Unknown',
        eta: record.eta || '',
        last_updated: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Upsert shipment data
      await db.execute(`
        INSERT INTO shipments (
          id, bol_number, shipper_name, consignee_name, 
          origin_country, destination_country, containers, 
          container_ids, status, eta, last_updated, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12
        ) ON CONFLICT (id) DO UPDATE SET
          bol_number = EXCLUDED.bol_number,
          shipper_name = EXCLUDED.shipper_name,
          consignee_name = EXCLUDED.consignee_name,
          origin_country = EXCLUDED.origin_country,
          destination_country = EXCLUDED.destination_country,
          containers = EXCLUDED.containers,
          container_ids = EXCLUDED.container_ids,
          status = EXCLUDED.status,
          eta = EXCLUDED.eta,
          last_updated = EXCLUDED.last_updated,
          updated_at = EXCLUDED.updated_at
      `, [
        shipmentData.id, shipmentData.bol_number, shipmentData.shipper_name,
        shipmentData.consignee_name, shipmentData.origin_country, shipmentData.destination_country,
        shipmentData.containers, shipmentData.container_ids, shipmentData.status,
        shipmentData.eta, shipmentData.last_updated, shipmentData.updated_at
      ]);
    }

    console.log('Database sync completed successfully');
  } catch (error) {
    console.error('Error syncing CSV to database:', error);
  }
}

export async function getShipmentsFromDatabase(): Promise<ShipmentData[]> {
  try {
    await createShipmentsTable();

    const result = await db.execute(`
      SELECT id, bol_number, shipper_name, consignee_name,
             origin_country, destination_country, containers,
             container_ids, status, eta, last_updated
      FROM shipments
      ORDER BY updated_at DESC
    `);

    return result.rows.map((row: any) => ({
      id: row.id,
      bol_number: row.bol_number || '',
      shipper_name: row.shipper_name || '',
      consignee_name: row.consignee_name || '',
      origin_country: row.origin_country || '',
      destination_country: row.destination_country || '',
      containers: row.containers || '0',
      container_ids: row.container_ids || '[]',
      status: row.status || 'Unknown',
      eta: row.eta || '',
      last_updated: row.last_updated || new Date().toISOString(),
    }));
  } catch (error) {
    console.error('Error getting shipments from database:', error);
    return [];
  }
}

export function parseCsvData(): ShipmentData[] {
  try {
    const csvFilePath = path.join(process.cwd(), 'shipments_data_20250905_204751.csv');

    if (!fs.existsSync(csvFilePath)) {
      console.log('CSV file not found, returning empty data');
      return [];
    }

    const csvContent = fs.readFileSync(csvFilePath, 'utf-8');
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
    });

    return records.map((record: any, index: number) => ({
      id: record.id || `shipment-${index + 1}`,
      bol_number: record.bol_number || '',
      shipper_name: record.shipper_name || '',
      consignee_name: record.consignee_name || '',
      origin_country: record.origin_country || '',
      destination_country: record.destination_country || '',
      containers: record.containers || '0',
      container_ids: record.container_ids || '[]',
      status: record.status || 'Unknown',
      eta: record.eta || '',
      last_updated: record.last_updated || new Date().toISOString(),
    }));
  } catch (error) {
    console.error('Error parsing CSV data:', error);
    return [];
  }
}