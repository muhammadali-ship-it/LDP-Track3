import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";
import { terminal49Client } from "./terminal49";

// Store for API logs
interface LogEntry {
  timestamp: Date;
  type: 'api' | 'webhook' | 'import' | 'error';
  method?: string;
  path?: string;
  status?: number;
  message: string;
  data?: any;
}

const apiLogs: LogEntry[] = [];
const MAX_LOGS = 1000;

// Helper function to add log
function addLog(entry: LogEntry) {
  apiLogs.unshift(entry);
  if (apiLogs.length > MAX_LOGS) {
    apiLogs.pop();
  }
  console.log(`[${entry.type.toUpperCase()}] ${entry.message}`);
}

// Middleware to check if user is authenticated
const requireAuth = (req: Request, res: Response, next: Function) => {
  // For now, we'll allow all requests since auth is not set up
  // You can add proper authentication later
  next();
};

// Middleware to check if user is admin
const requireAdmin = (req: Request, res: Response, next: Function) => {
  // For now, we'll allow all requests
  // You can add proper admin check later
  next();
};

// Middleware to log API requests
const logApiRequest = (req: Request, res: Response, next: Function) => {
  const start = Date.now();
  const originalSend = res.send;
  const originalJson = res.json;
  
  // Capture response
  res.json = function(data) {
    res.locals.responseData = data;
    return originalJson.call(this, data);
  };
  
  res.send = function(data) {
    res.locals.responseData = data;
    return originalSend.call(this, data);
  };
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (req.path.startsWith('/api')) {
      addLog({
        timestamp: new Date(),
        type: 'api',
        method: req.method,
        path: req.path,
        status: res.statusCode,
        message: `${req.method} ${req.path} completed in ${duration}ms`,
        data: res.locals.responseData
      });
    }
  });
  
  next();
};

export function registerRoutes(app: Express): Server {
  // Apply logging middleware
  app.use(logApiRequest);
  
  // API Routes
  
  // Get API logs
  app.get('/api/admin/logs', requireAdmin, (req, res) => {
    res.json(apiLogs);
  });
  
  // Clear all container data
  app.post('/api/admin/clear-data', requireAdmin, async (req, res) => {
    try {
      addLog({
        timestamp: new Date(),
        type: 'import',
        message: 'Starting data clear operation'
      });
      
      // Clear containers table
      await db.execute(sql`TRUNCATE TABLE containers`);
      
      addLog({
        timestamp: new Date(),
        type: 'import',
        message: 'Successfully cleared all container data'
      });
      
      res.json({ success: true, message: 'All container data cleared' });
    } catch (error) {
      addLog({
        timestamp: new Date(),
        type: 'error',
        message: `Failed to clear data: ${error}`
        // Removed error details for cleaner logs
      });
      console.error('Error clearing data:', error);
      res.status(500).json({ error: 'Failed to clear data' });
    }
  });
  
  // Trigger fresh Terminal 49 import
  app.post('/api/admin/import-terminal49', requireAdmin, async (req, res) => {
    try {
      addLog({
        timestamp: new Date(),
        type: 'import',
        message: 'Starting Terminal 49 data import'
      });
      
      // Fetch shipments from Terminal 49 API
      addLog({
        timestamp: new Date(),
        type: 'import',
        message: 'Fetching shipments from Terminal 49 API...'
      });
      
      const shipments = await terminal49Client.fetchAllShipments();
      
      addLog({
        timestamp: new Date(),
        type: 'import',
        message: `Fetched ${shipments.length} shipments from Terminal 49`
      });
      
      // Import shipments and containers into database
      addLog({
        timestamp: new Date(),
        type: 'import',
        message: 'Importing data into database...'
      });
      
      const { shipmentsImported, containersImported, eventsImported } = await terminal49Client.importShipmentsToDatabase(shipments);
      
      addLog({
        timestamp: new Date(),
        type: 'import',
        message: `Successfully imported ${shipmentsImported} shipments, ${containersImported} containers, ${eventsImported} events`
      });
      
      addLog({
        timestamp: new Date(),
        type: 'import',
        message: 'Terminal 49 import completed successfully'
      });
      
      res.json({ 
        success: true, 
        message: `Successfully imported ${shipmentsImported} shipments, ${containersImported} containers, ${eventsImported} events` 
      });
    } catch (error) {
      addLog({
        timestamp: new Date(),
        type: 'error',
        message: `Import failed: ${error}`
        // Removed error details for cleaner logs
      });
      console.error('Error importing Terminal 49 data:', error);
      res.status(500).json({ error: 'Failed to import Terminal 49 data' });
    }
  });
  
  // Terminal 49 webhook endpoint
  app.post('/api/webhook/terminal49', async (req, res) => {
    try {
      // Parse webhook to determine what's being updated
      let updateSummary = 'Terminal 49 webhook received';
      const webhookData = req.body;
      
      // Determine the type of update based on webhook structure
      if (webhookData) {
        const eventType = webhookData.type || webhookData.event_type || 'unknown';
        const resourceType = webhookData.resource_type || '';
        
        // Build a meaningful summary without exposing actual data
        if (webhookData.data) {
          const data = webhookData.data;
          if (data.type === 'container' || resourceType === 'container') {
            const containerId = data.id || 'unknown';
            const attributes = data.attributes || {};
            
            // Determine what changed
            if (attributes.status) {
              updateSummary = `Container status updated to: ${attributes.status}`;
            } else if (attributes.pod_eta_at) {
              updateSummary = `Container ETA updated`;
            } else if (attributes.available_for_pickup !== undefined) {
              updateSummary = `Container pickup availability changed to: ${attributes.available_for_pickup}`;
            } else if (attributes.last_free_day_on) {
              updateSummary = `Container last free day updated`;
            } else {
              updateSummary = `Container information updated`;
            }
          } else if (data.type === 'shipment' || resourceType === 'shipment') {
            const shipmentId = data.id || 'unknown';
            const attributes = data.attributes || {};
            
            if (attributes.pod_eta_at) {
              updateSummary = `Shipment ETA updated`;
            } else if (attributes.status) {
              updateSummary = `Shipment status updated to: ${attributes.status}`;
            } else {
              updateSummary = `Shipment information updated`;
            }
          } else if (eventType.includes('transport_event')) {
            updateSummary = `New transport event recorded`;
          } else {
            updateSummary = `${eventType} event received`;
          }
        }
      }
      
      addLog({
        timestamp: new Date(),
        type: 'webhook',
        message: updateSummary
        // Removed data field to avoid showing payload
      });
      
      // Process webhook data and update database
      await terminal49Client.processWebhook(webhookData);
      
      res.json({ success: true });
    } catch (error) {
      addLog({
        timestamp: new Date(),
        type: 'error',
        message: `Webhook processing failed: ${error}`
        // Removed error data to avoid showing sensitive information
      });
      console.error('Error processing webhook:', error);
      res.status(500).json({ error: 'Failed to process webhook' });
    }
  });
  
  // Get all containers (shipments) - Admin only
  app.get('/api/admin/containers', async (req, res) => {
    try {
      const result = await db.execute(sql`
        SELECT DISTINCT 
          id,
          shipment_id,
          bol_number,
          container_number,
          customer_name,
          tags,
          shipping_line_name,
          pol_port_name,
          pod_port_name,
          destination_name,
          pod_eta_at,
          status,
          equipment_type,
          last_free_day_on,
          pickup_appointment_at,
          available_for_pickup
        FROM containers 
        ORDER BY pod_eta_at DESC
        LIMIT 500
      `);
      res.json(result.rows);
    } catch (error) {
      console.error('Error fetching containers:', error);
      res.status(500).json({ error: 'Failed to fetch containers' });
    }
  });
  
  // Get shipment details with containers and events
  app.get('/api/shipments/:id', async (req, res) => {
    try {
      const { id } = req.params;
      
      // Get all containers for this shipment
      const containersResult = await db.execute(sql`
        SELECT * FROM containers 
        WHERE shipment_id = ${id} OR bol_number = ${id}
      `);
      
      if (containersResult.rows.length === 0) {
        return res.status(404).json({ error: 'Shipment not found' });
      }
      
      // Get all events for these containers
      const containerIds = containersResult.rows.map(c => (c as any).id);
      let eventsResult = { rows: [] };
      if (containerIds.length > 0) {
        eventsResult = await db.execute(sql`
          SELECT * FROM container_events 
          WHERE container_id IN (${sql.join(containerIds.map(id => sql`${id}`), sql`, `)})
          ORDER BY timestamp DESC
        `);
      }
      
      res.json({
        containers: containersResult.rows,
        events: eventsResult.rows
      });
    } catch (error) {
      console.error('Error fetching shipment details:', error);
      res.status(500).json({ error: 'Failed to fetch shipment details' });
    }
  });
  
  // Get unique tags from containers
  app.get('/api/admin/tags', async (req, res) => {
    try {
      const result = await db.execute(sql`
        SELECT DISTINCT unnest(string_to_array(replace(replace(tags, '[', ''), ']', ''), ', '))::text as tag
        FROM containers
        WHERE tags IS NOT NULL AND tags != '[]'
        ORDER BY tag
      `);
      
      // Extract unique tag prefixes and values
      const tags = result.rows.map(row => (row as any).tag);
      const uniqueTags = Array.from(new Set(tags));
      
      res.json(uniqueTags);
    } catch (error) {
      console.error('Error fetching tags:', error);
      res.status(500).json({ error: 'Failed to fetch tags' });
    }
  });
  
  // Get all users
  app.get('/api/admin/users', async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  });
  
  // Create a new user
  app.post('/api/admin/users', async (req, res) => {
    try {
      const { email, name, role } = req.body;
      const user = await storage.createUser({ email, name, role });
      res.json(user);
    } catch (error) {
      console.error('Error creating user:', error);
      res.status(500).json({ error: 'Failed to create user' });
    }
  });
  
  // Update user
  app.put('/api/admin/users/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { email, name, role } = req.body;
      const user = await storage.updateUser(id, { email, name, role });
      res.json(user);
    } catch (error) {
      console.error('Error updating user:', error);
      res.status(500).json({ error: 'Failed to update user' });
    }
  });
  
  // Delete user
  app.delete('/api/admin/users/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteUser(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ error: 'Failed to delete user' });
    }
  });
  
  // Get user tags
  app.get('/api/admin/users/:id/tags', async (req, res) => {
    try {
      const { id } = req.params;
      const tags = await storage.getUserTags(id);
      res.json(tags);
    } catch (error) {
      console.error('Error fetching user tags:', error);
      res.status(500).json({ error: 'Failed to fetch user tags' });
    }
  });
  
  // Update user tags
  app.put('/api/admin/users/:id/tags', async (req, res) => {
    try {
      const { id } = req.params;
      const { tagIds } = req.body;
      await storage.updateUserTags(id, tagIds);
      res.json({ success: true });
    } catch (error) {
      console.error('Error updating user tags:', error);
      res.status(500).json({ error: 'Failed to update user tags' });
    }
  });
  
  // Get containers filtered by user's tags (only truly active shipments)
  app.get('/api/containers', async (req, res) => {
    try {
      // Filter for truly active containers only based on multiple criteria:
      // 1. Not delivered (pod_full_out_at IS NULL)
      // 2. Has recent activity OR future ETA
      // 3. Exclude old arrivals (more than 14 days ago)
      const result = await db.execute(sql`
        WITH active_containers AS (
          SELECT DISTINCT 
            c.id,
            c.shipment_id,
            c.bol_number,
            c.container_number,
            c.customer_name,
            c.tags,
            c.shipping_line_name,
            c.pol_port_name,
            c.pod_port_name,
            c.destination_name,
            c.pod_eta_at,
            c.status,
            c.equipment_type,
            c.last_free_day_on,
            c.pickup_appointment_at,
            c.available_for_pickup,
            c.pod_ata_at,
            MAX(ce.timestamp) as last_event
          FROM containers c
          LEFT JOIN container_events ce ON ce.container_id = c.id
          WHERE c.tags IS NOT NULL
            AND c.pod_full_out_at IS NULL
            AND c.empty_terminated_at IS NULL
          GROUP BY c.id, c.shipment_id, c.bol_number, c.container_number, c.customer_name,
                   c.tags, c.shipping_line_name, c.pol_port_name, c.pod_port_name,
                   c.destination_name, c.pod_eta_at, c.status, c.equipment_type,
                   c.last_free_day_on, c.pickup_appointment_at, c.available_for_pickup, c.pod_ata_at
        )
        SELECT 
          id,
          shipment_id,
          bol_number,
          container_number,
          customer_name,
          tags,
          shipping_line_name,
          pol_port_name,
          pod_port_name,
          destination_name,
          pod_eta_at,
          status,
          equipment_type,
          last_free_day_on,
          pickup_appointment_at,
          available_for_pickup
        FROM active_containers
        WHERE (
          -- Not yet arrived at destination AND has future or recent ETA
          (pod_ata_at IS NULL AND pod_eta_at IS NOT NULL AND pod_eta_at::timestamp > NOW() - INTERVAL '30 days')
          OR
          -- Arrived within last 7 days (more strict)
          (pod_ata_at IS NOT NULL AND pod_ata_at::timestamp > NOW() - INTERVAL '7 days')
          OR
          -- Has future ETA (still expected)
          (pod_eta_at IS NOT NULL AND pod_eta_at::timestamp > NOW())
          OR
          -- Has recent events (within 14 days - more strict)
          (last_event IS NOT NULL AND last_event::timestamp > NOW() - INTERVAL '14 days')
        )
        -- Additional filtering to exclude definitely inactive containers
        AND NOT (
          -- Exclude if delivered more than 3 days ago without future activity
          pod_ata_at IS NOT NULL 
          AND pod_ata_at::timestamp < NOW() - INTERVAL '3 days'
          AND (pod_eta_at IS NULL OR pod_eta_at::timestamp < NOW())
          AND (last_event IS NULL OR last_event::timestamp < NOW() - INTERVAL '7 days')
        )
        ORDER BY pod_eta_at DESC
        LIMIT 200
      `);
      
      console.log(`[API] Returning ${result.rows.length} truly active containers`);
      res.json(result.rows);
    } catch (error) {
      console.error('Error fetching containers:', error);
      res.status(500).json({ error: 'Failed to fetch containers' });
    }
  });
  
  // Get container details by ID
  app.get('/api/containers/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const result = await db.execute(sql`
        SELECT * FROM containers WHERE id = ${id}
      `);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Container not found' });
      }
      
      res.json(result.rows[0]);
    } catch (error) {
      console.error('Error fetching container:', error);
      res.status(500).json({ error: 'Failed to fetch container' });
    }
  });
  
  // Get tags from the system
  app.get('/api/tags', async (req, res) => {
    try {
      const tags = await storage.getAllTags();
      res.json(tags);
    } catch (error) {
      console.error('Error fetching tags:', error);
      res.status(500).json({ error: 'Failed to fetch tags' });
    }
  });
  
  // Create a new tag
  app.post('/api/tags', async (req, res) => {
    try {
      const { name, description } = req.body;
      const tag = await storage.createTag({ name, description });
      res.json(tag);
    } catch (error) {
      console.error('Error creating tag:', error);
      res.status(500).json({ error: 'Failed to create tag' });
    }
  });

  // Export all container data to CSV
  app.get('/api/export/containers', async (req, res) => {
    try {
      // Get ALL container data (not just active ones)
      const result = await db.execute(sql`
        SELECT 
          bol_number,
          container_number,
          customer_name,
          tags,
          shipping_line_name,
          pol_port_name,
          pod_port_name,
          destination_name,
          pod_eta_at,
          pod_ata_at,
          pod_full_out_at,
          status,
          equipment_type,
          last_free_day_on,
          pickup_appointment_at,
          available_for_pickup,
          holds_at_pod_terminal,
          fees_at_pod_terminal,
          pod_discharged_at,
          final_destination_full_out_at,
          pol_etd_at,
          pol_atd_at,
          destination_eta_at,
          destination_ata_at,
          pod_vessel_name,
          pod_voyage_number,
          created_at_original,
          updated_at_original
        FROM containers
        ORDER BY pod_eta_at DESC, bol_number, container_number
      `);

      // Convert to CSV format
      const containers = result.rows;
      
      // Define CSV headers
      const headers = [
        'BOL Number',
        'Container Number',
        'Customer',
        'Tags',
        'Shipping Line',
        'Port of Loading',
        'Port of Discharge',
        'Destination',
        'POD ETA',
        'POD ATA',
        'POD Full Out Date',
        'Status',
        'Equipment Type',
        'Last Free Day',
        'Pickup Appointment',
        'Available for Pickup',
        'Holds at POD Terminal',
        'Fees at POD Terminal',
        'POD Discharged At',
        'Final Destination Full Out',
        'POL ETD',
        'POL ATD',
        'Destination ETA',
        'Destination ATA',
        'Vessel Name',
        'Voyage Number',
        'Created At',
        'Updated At'
      ];

      // Create CSV content
      let csvContent = headers.join(',') + '\n';
      
      containers.forEach(container => {
        const row = [
          container.bol_number || '',
          container.container_number || '',
          container.customer_name || '',
          container.tags || '',
          container.shipping_line_name || '',
          container.pol_port_name || '',
          container.pod_port_name || '',
          container.destination_name || '',
          container.pod_eta_at || '',
          container.pod_ata_at || '',
          container.pod_full_out_at || '',
          container.status || '',
          container.equipment_type || '',
          container.last_free_day_on || '',
          container.pickup_appointment_at || '',
          container.available_for_pickup ? 'Yes' : 'No',
          container.holds_at_pod_terminal || '',
          container.fees_at_pod_terminal || '',
          container.pod_discharged_at || '',
          container.final_destination_full_out_at || '',
          container.pol_etd_at || '',
          container.pol_atd_at || '',
          container.destination_eta_at || '',
          container.destination_ata_at || '',
          container.pod_vessel_name || '',
          container.pod_voyage_number || '',
          container.created_at_original || '',
          container.updated_at_original || ''
        ];
        
        // Escape values that contain commas or quotes
        const escapedRow = row.map(value => {
          const strValue = String(value);
          if (strValue.includes(',') || strValue.includes('"') || strValue.includes('\n')) {
            return `"${strValue.replace(/"/g, '""')}"`;
          }
          return strValue;
        });
        
        csvContent += escapedRow.join(',') + '\n';
      });

      // Set headers for CSV download
      const timestamp = new Date().toISOString().split('T')[0];
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="container_export_${timestamp}.csv"`);
      
      console.log(`[API] Exporting ${containers.length} containers to CSV`);
      res.send(csvContent);
    } catch (error) {
      console.error('Error exporting containers:', error);
      res.status(500).json({ error: 'Failed to export containers' });
    }
  });

  // Manual import from Terminal49
  app.post('/api/import/terminal49', async (req, res) => {
    try {
      console.log('[IMPORT] Starting manual Terminal49 import...');
      
      // Fetch all shipments from Terminal49
      const shipments = await terminal49Client.fetchAllShipments();
      console.log(`[IMPORT] Fetched ${shipments.length} shipments from Terminal49`);
      
      // Import them to database
      const result = await terminal49Client.importShipmentsToDatabase(shipments);
      console.log(`[IMPORT] Import completed:`, result);
      
      res.json({
        success: true,
        message: 'Import completed successfully',
        result
      });
    } catch (error) {
      console.error('[IMPORT] Error during manual import:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Import failed', 
        details: error.message 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}