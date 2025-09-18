import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";
import { terminal49Client } from "./terminal49";
import { webhookPayloads } from "../shared/schema";

// LOCODE to port name mapping
const LOCODE_TO_PORT: { [key: string]: string } = {
  'OMSLL': 'Salalah, Oman',
  'AEDXB': 'Dubai, UAE', 
  'AEJEA': 'Jebel Ali, UAE',
  'SGSIN': 'Singapore',
  'CNSHA': 'Shanghai, China',
  'CNNGB': 'Ningbo, China',
  'CNQIN': 'Qingdao, China',
  'CNTAO': 'Qingdao, China',
  'HKHKG': 'Hong Kong',
  'PKKHI': 'Karachi, Pakistan',
  'PKBQM': 'Port Qasim, Pakistan',
  'USLAX': 'Los Angeles, USA',
  'USLGB': 'Long Beach, USA',
  'USNYC': 'New York, USA',
  'USCHS': 'Charleston, USA',
  'USOAK': 'Oakland, USA',
  'USHLC': 'Houston, USA',
  'USSVH': 'Savannah, USA',
  'USNRF': 'Norfolk, USA',
  'USMIA': 'Miami, USA',
  'USBAL': 'Baltimore, USA',
  'USBOS': 'Boston, USA',
  'USPHL': 'Philadelphia, USA'
};

// Route analysis function - extracts clean POL → TS → POD route from Terminal49 events
function analyzeShipmentRoute(events: any[]): { ports: Array<{ name: string, type: 'origin' | 'transshipment' | 'destination', locode?: string }> } {
  if (!events || events.length === 0) {
    return { ports: [] };
  }
  
  const ports: Array<{ name: string, type: 'origin' | 'transshipment' | 'destination', locode?: string }> = [];
  const portSequence = new Map<string, { name: string, type: string, firstEventTime: number }>();
  
  // Sort events by timestamp
  const sortedEvents = events.sort((a: any, b: any) => 
    new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime()
  );
  
  // Process each event to build port sequence
  for (const event of sortedEvents) {
    try {
      if (!event.raw_data) continue;
      
      const rawData = typeof event.raw_data === 'string' ? JSON.parse(event.raw_data) : event.raw_data;
      const locationLocode = rawData.location_locode;
      const eventType = event.event_type || '';
      const timestamp = new Date(event.timestamp || 0).getTime();
      
      if (!locationLocode) continue;
      
      const portName = LOCODE_TO_PORT[locationLocode] || locationLocode;
      
      // Track the first occurrence of each port with its event type
      if (!portSequence.has(locationLocode)) {
        let portType = 'transshipment';
        
        // Determine port type based on event type
        if (eventType.includes('vessel_loaded') || eventType.includes('vessel_departed')) {
          portType = 'origin';
        } else if (eventType.includes('transshipment')) {
          portType = 'transshipment';
        } else if (eventType.includes('vessel_discharged') || eventType.includes('vessel_arrived')) {
          // Check if this is the final discharge (no transshipments after)
          const hasLaterTransshipments = sortedEvents.some((e: any) => {
            const eTimestamp = new Date(e.timestamp || 0).getTime();
            return eTimestamp > timestamp && e.event_type?.includes('transshipment');
          });
          
          if (!hasLaterTransshipments) {
            portType = 'destination';
          }
        }
        
        portSequence.set(locationLocode, {
          name: portName,
          type: portType,
          firstEventTime: timestamp
        });
      }
    } catch (error) {
      console.error('Error parsing event raw_data:', error);
    }
  }
  
  // Convert map to array and sort by first event time
  const sortedPorts = Array.from(portSequence.entries())
    .sort((a, b) => a[1].firstEventTime - b[1].firstEventTime)
    .map(([locode, data]) => ({
      name: data.name,
      type: data.type as 'origin' | 'transshipment' | 'destination',
      locode: locode
    }));
  
  // Ensure proper port types
  if (sortedPorts.length > 0) {
    // First port is always origin
    sortedPorts[0].type = 'origin';
    
    // Last port is always destination if we have more than one port
    if (sortedPorts.length > 1) {
      sortedPorts[sortedPorts.length - 1].type = 'destination';
    }
    
    // Middle ports are transshipments
    for (let i = 1; i < sortedPorts.length - 1; i++) {
      sortedPorts[i].type = 'transshipment';
    }
  }
  
  return { ports: sortedPorts };
}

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

// Simple session storage (in production, use proper sessions with express-session)
const sessions: Map<string, { userId: string; expiresAt: Date }> = new Map();

// Extend Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: string; email: string };
    }
  }
}

// Helper to get user from session
async function getUserFromSession(sessionId: string) {
  const session = sessions.get(sessionId);
  if (!session || session.expiresAt < new Date()) {
    sessions.delete(sessionId);
    return null;
  }
  const user = await storage.getUser(session.userId);
  return user;
}

// Middleware to check if user is authenticated
const requireAuth = async (req: Request, res: Response, next: Function) => {
  try {
    const sessionId = req.headers['x-session-id'] as string || req.headers.authorization?.replace('Bearer ', '');
    if (!sessionId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const user = await getUserFromSession(sessionId);
    if (!user) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
    
    (req as any).user = { id: user.id, role: user.role, email: user.email };
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Authentication error' });
  }
};

// Middleware to check if user is admin
const requireAdmin = async (req: Request, res: Response, next: Function) => {
  try {
    const sessionId = req.headers['x-session-id'] as string || req.headers.authorization?.replace('Bearer ', '');
    if (!sessionId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const user = await getUserFromSession(sessionId);
    if (!user) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
    
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    (req as any).user = { id: user.id, role: user.role, email: user.email };
    next();
  } catch (error) {
    console.error('Admin middleware error:', error);
    res.status(500).json({ error: 'Authentication error' });
  }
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
      // Limit response data to prevent JSON serialization errors
      let logData = res.locals.responseData;
      try {
        const dataStr = JSON.stringify(logData);
        // If data is too large (> 10KB), truncate or summarize
        if (dataStr && dataStr.length > 10000) {
          if (Array.isArray(logData)) {
            logData = { 
              summary: `Array with ${logData.length} items`, 
              preview: logData.slice(0, 2),
              truncated: true 
            };
          } else if (typeof logData === 'object') {
            logData = { 
              summary: `Object with ${Object.keys(logData).length} keys`, 
              keys: Object.keys(logData).slice(0, 10),
              truncated: true 
            };
          }
        }
      } catch (e) {
        logData = { error: 'Failed to serialize response data', truncated: true };
      }

      addLog({
        timestamp: new Date(),
        type: 'api',
        method: req.method,
        path: req.path,
        status: res.statusCode,
        message: `${req.method} ${req.path} completed in ${duration}ms`,
        data: logData
      });
    }
  });
  
  next();
};

export function registerRoutes(app: Express): Server {
  // Apply logging middleware
  app.use(logApiRequest);
  
  // API Routes
  
  // Authentication endpoints
  
  // Login endpoint (for testing - in production use proper OAuth)
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      
      // Basic test credentials for development
      // In production, use proper password hashing and database storage
      const testCredentials: { [email: string]: { password: string; role?: string } } = {
        'admin@ldplogistic.com': { password: 'admin123', role: 'admin' },
        'kundan@ldplogistic.com': { password: 'admin123', role: 'admin' },
        'user@test.com': { password: 'user123' },
        'demo@test.com': { password: 'demo123' }
      };
      
      // Check if email exists in test credentials
      const testUser = testCredentials[email];
      if (!testUser || testUser.password !== password) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
      
      // Get or create user in database
      let user = await storage.getUserByEmail(email);
      
      if (!user) {
        // Create user with predetermined role
        user = await storage.createUser({
          name: email.split('@')[0],
          email,
          role: testUser.role || 'user'
        });
      } else if (testUser.role && user.role !== testUser.role) {
        // Update role if it doesn't match test credentials
        user = await storage.updateUser(user.id, { role: testUser.role });
      }
      
      // Ensure user exists
      if (!user) {
        return res.status(500).json({ error: 'Failed to create or update user' });
      }
      
      // Create session
      const sessionId = Math.random().toString(36).substring(2) + Date.now().toString(36);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
      sessions.set(sessionId, { userId: user.id, expiresAt });
      
      res.json({ 
        sessionId,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  });
  
  // Logout endpoint
  app.post('/api/auth/logout', (req, res) => {
    const sessionId = req.headers['x-session-id'] as string || req.headers.authorization?.replace('Bearer ', '');
    if (sessionId) {
      sessions.delete(sessionId);
    }
    res.json({ success: true });
  });
  
  // Get current user
  app.get('/api/user/me', async (req, res) => {
    try {
      const sessionId = req.headers['x-session-id'] as string || req.headers.authorization?.replace('Bearer ', '');
      
      if (!sessionId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }
      
      const user = await getUserFromSession(sessionId);
      if (!user) {
        return res.status(401).json({ error: 'Session expired' });
      }
      
      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ error: 'Failed to get user' });
    }
  });
  
  // Get dashboard metrics
  app.get('/api/admin/metrics', requireAdmin, async (req, res) => {
    try {
      // Get total containers
      const containerCountResult = await db.execute(sql`
        SELECT COUNT(*) as count FROM containers
      `);
      
      // Get total shipments - count directly from shipments table
      const shipmentCountResult = await db.execute(sql`
        SELECT COUNT(*) as count FROM shipments
      `);
      
      // Get active containers (in transit/not delivered) - based on actual status values
      const activeContainersResult = await db.execute(sql`
        SELECT COUNT(*) as count FROM containers 
        WHERE status IN ('active', 'available', 'in_transit', 'loaded', 'on_vessel', 'at_port')
        AND status NOT IN ('delivered', 'empty_terminated')
      `);
      
      // Get shipment status counts - count from actual shipment data
      const shipmentStatusResult = await db.execute(sql`
        SELECT 
          COUNT(CASE WHEN status = 'active' THEN 1 END) as active,
          COUNT(CASE WHEN status = 'delivered' THEN 1 END) as delivered,
          COUNT(CASE WHEN status = 'in_transit' THEN 1 END) as in_transit,
          COUNT(CASE WHEN status LIKE '%overdue%' THEN 1 END) as overdue,
          COUNT(CASE WHEN status LIKE '%pickup%' THEN 1 END) as available_pickup
        FROM shipments
      `);
      
      // Get webhook activity in last 24 hours
      const webhookActivity = apiLogs
        .filter((log: LogEntry) => log.type === 'webhook')
        .filter((log: LogEntry) => {
          const logTime = new Date(log.timestamp).getTime();
          const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
          return logTime > oneDayAgo;
        });
      
      // Get shipments updated/created in last 24 hours - count from shipments table
      const recentShipmentsResult = await db.execute(sql`
        SELECT COUNT(*) as count 
        FROM shipments 
        WHERE (
          "updatedAt" > NOW() - INTERVAL '24 hours'
          OR "createdAt" > NOW() - INTERVAL '24 hours'
        )
      `);
      
      // Count webhook events by type
      const webhookSummary = {
        total: webhookActivity.length,
        updates: webhookActivity.filter((log: LogEntry) => 
          log.message.toLowerCase().includes('updated')).length,
        creates: webhookActivity.filter((log: LogEntry) => 
          log.message.toLowerCase().includes('created') || 
          log.message.toLowerCase().includes('new')).length,
        statusChanges: webhookActivity.filter((log: LogEntry) => 
          log.message.toLowerCase().includes('status')).length,
      };
      
      // Extract shipment status counts
      const statusCounts = shipmentStatusResult.rows[0] as any;
      
      res.json({
        totalContainers: parseInt(String(containerCountResult.rows[0]?.count || 0)),
        totalShipments: parseInt(String(shipmentCountResult.rows[0]?.count || 0)),
        activeContainers: parseInt(String(activeContainersResult.rows[0]?.count || 0)),
        recentlyUpdatedShipments: parseInt(String(recentShipmentsResult.rows[0]?.count || 0)),
        // Add shipment status breakdown
        inTransit: parseInt(String(statusCounts?.active || 0)), // Map 'active' to 'in_transit' for display
        delivered: parseInt(String(statusCounts?.delivered || 0)),
        overdue: parseInt(String(statusCounts?.overdue || 0)),
        availableForPickup: parseInt(String(statusCounts?.available_pickup || 0)),
        webhookActivity: webhookSummary,
        recentWebhooks: webhookActivity.slice(0, 10) // Last 10 webhook events
      });
    } catch (error) {
      console.error('Error fetching metrics:', error);
      res.status(500).json({ error: 'Failed to fetch metrics' });
    }
  });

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
      
      const { shipments, containers } = await terminal49Client.fetchAllShipments();
      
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
      
      const { shipmentsImported, containersImported, eventsImported } = await terminal49Client.importShipmentsToDatabase({ shipments, containers });
      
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
  
  // Health check endpoint (publicly accessible)
  app.get('/api/health', (req, res) => {
    res.status(200).json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });
  
  // Terminal 49 webhook endpoint - verification handlers
  app.get('/api/webhook/terminal49', (req, res) => {
    res.status(200).json({ ok: true, challenge: req.query.challenge || undefined });
  });
  
  app.head('/api/webhook/terminal49', (_req, res) => {
    res.sendStatus(200);
  });
  
  // Terminal 49 webhook endpoint - main processor
  app.post('/api/webhook/terminal49', async (req, res) => {
    const startTime = Date.now();
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
    const userAgent = req.get('User-Agent') || 'unknown';
    const payload = req.body;
    
    try {
      // 1. Log the entire payload to console for debugging
      console.log('=== TERMINAL49 WEBHOOK RECEIVED ===');
      console.log('Timestamp:', new Date().toISOString());
      console.log('Source IP:', clientIP);
      console.log('User-Agent:', userAgent);
      console.log('Complete JSON Payload:');
      console.log(JSON.stringify(payload, null, 2));
      console.log('=== END WEBHOOK PAYLOAD ===');
      
      // 2. Extract key details (handle missing fields gracefully)
      let eventType = null;
      let resourceType = null;
      let shipmentNumber = null;
      let containerNumber = null;
      let status = null;
      
      // Safe extraction with fallbacks
      try {
        eventType = payload?.type || payload?.event_type || null;
        resourceType = payload?.resource_type || payload?.data?.type || null;
        
        // Extract container number from various possible locations
        if (payload?.data?.attributes) {
          containerNumber = payload.data.attributes.container_number || 
                           payload.data.attributes.number || null;
        }
        
        // Extract shipment number (BOL) from various possible locations
        if (payload?.data?.attributes) {
          shipmentNumber = payload.data.attributes.mbl || 
                          payload.data.attributes.bol_number || 
                          payload.data.attributes.shipment_number || null;
        }
        
        // Extract status
        if (payload?.data?.attributes) {
          status = payload.data.attributes.status || null;
        }
        
        // Additional extraction from relationships if available
        if (!shipmentNumber && payload?.data?.relationships?.shipment?.data?.id) {
          shipmentNumber = payload.data.relationships.shipment.data.id;
        }
        
      } catch (extractionError) {
        console.log('Field extraction error (continuing anyway):', extractionError);
      }
      
      // 3. Save the complete payload to database
      const processingTime = Date.now() - startTime;
      
      await db.insert(webhookPayloads).values({
        payload: payload,
        event_type: eventType,
        resource_type: resourceType,
        shipment_number: shipmentNumber,
        container_number: containerNumber,
        status: status,
        source_ip: clientIP,
        user_agent: userAgent,
        processing_time_ms: processingTime
      });
      
      // Log successful processing
      addLog({
        timestamp: new Date(),
        type: 'webhook',
        message: `✅ Terminal49 webhook saved successfully`,
        data: {
          eventType,
          resourceType,
          shipmentNumber,
          containerNumber,
          status,
          processingTimeMs: processingTime,
          payloadSize: JSON.stringify(payload).length
        }
      });
      
      // Continue with existing container processing if needed
      try {
        await terminal49Client.processWebhook(payload);
      } catch (processingError) {
        console.log('Container processing error (webhook still saved):', processingError);
      }
      
      // 4. Return 200 OK with JSON confirmation
      res.status(200).json({ 
        success: true,
        message: 'Webhook received and processed successfully',
        timestamp: new Date().toISOString(),
        extracted: {
          event_type: eventType,
          resource_type: resourceType,
          shipment_number: shipmentNumber,
          container_number: containerNumber,
          status: status
        }
      });
      
    } catch (error) {
      const processingTime = Date.now() - startTime;
      
      console.error('=== WEBHOOK PROCESSING ERROR ===');
      console.error('Error:', error);
      console.error('Payload that caused error:', JSON.stringify(payload, null, 2));
      console.error('=== END ERROR ===');
      
      addLog({
        timestamp: new Date(),
        type: 'error',
        message: `❌ Webhook processing failed: ${error}`,
        data: {
          processingTimeMs: processingTime,
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      });
      
      // Still return 200 to Terminal49 so they don't retry
      res.status(200).json({ 
        success: false,
        error: 'Internal processing error',
        message: 'Webhook received but processing failed'
      });
    }
  });
  
  // Container update webhook endpoint
  app.post('/api/webhooks/container-update', async (req, res) => {
    const startTime = Date.now();
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
    const userAgent = req.get('User-Agent') || 'unknown';
    const payload = req.body;
    
    try {
      // 1. Log the full JSON payload to console (pretty printed)
      console.log('=== CONTAINER UPDATE WEBHOOK RECEIVED ===');
      console.log('Timestamp:', new Date().toISOString());
      console.log('Source IP:', clientIP);
      console.log('User-Agent:', userAgent);
      console.log('Full JSON Payload:');
      console.log(JSON.stringify(payload, null, 2));
      console.log('=== END WEBHOOK PAYLOAD ===');
      
      // 2. Extract key fields
      let shipmentNumber = null;
      let containerNumber = null;
      let status = null;
      
      // Safe extraction with fallbacks
      try {
        // Extract shipment_number: mbl → bol_number → shipment_number → null (STRICT)
        if (payload?.data?.attributes?.mbl) {
          shipmentNumber = payload.data.attributes.mbl;
        } else if (payload?.data?.attributes?.bol_number) {
          shipmentNumber = payload.data.attributes.bol_number;
        } else if (payload?.data?.attributes?.shipment_number) {
          shipmentNumber = payload.data.attributes.shipment_number;
        } else {
          shipmentNumber = null;
        }
        
        // Extract container_number: ONLY from attributes.container_number, no fallbacks
        if (payload?.data?.attributes?.container_number) {
          containerNumber = payload.data.attributes.container_number;
        } else {
          containerNumber = null;
        }
        
        // Extract status
        if (payload?.data?.attributes?.status) {
          status = payload.data.attributes.status;
        } else {
          status = null;
        }
        
      } catch (extractionError) {
        console.log('Field extraction error (continuing anyway):', extractionError);
      }
      
      // 3. Save both raw payload and extracted fields to database
      const processingTime = Date.now() - startTime;
      
      await db.insert(webhookPayloads).values({
        payload: payload,
        event_type: payload?.type || payload?.event_type || 'container_update',
        resource_type: payload?.resource_type || payload?.data?.type || 'container',
        shipment_number: shipmentNumber,
        container_number: containerNumber,
        status: status,
        source_ip: clientIP,
        user_agent: userAgent,
        processing_time_ms: processingTime
      });
      
      // 4. Always respond with 200 OK and specified JSON format
      res.status(200).json({
        success: true,
        message: 'Webhook received and processed successfully',
        extracted: {
          shipment_number: shipmentNumber,
          container_number: containerNumber,
          status: status
        }
      });
      
    } catch (error) {
      const processingTime = Date.now() - startTime;
      
      console.error('=== WEBHOOK PROCESSING ERROR ===');
      console.error('Error:', error);
      console.error('Payload that caused error:', JSON.stringify(payload, null, 2));
      console.error('=== END ERROR ===');
      
      // Still return 200 OK to prevent retries
      res.status(200).json({
        success: false,
        message: 'Webhook received but processing failed',
        extracted: {
          shipment_number: null,
          container_number: null,
          status: null
        }
      });
    }
  });

  // Get all webhook logs endpoint
  app.get('/api/webhooks/logs', async (req, res) => {
    try {
      const result = await db.execute(sql`
        SELECT 
          id,
          payload,
          event_type,
          resource_type,
          shipment_number,
          container_number,
          status,
          source_ip,
          user_agent,
          processing_time_ms,
          created_at
        FROM webhook_payloads 
        ORDER BY created_at DESC
        LIMIT 100
      `);
      res.json(result.rows);
    } catch (error) {
      console.error('Error fetching webhook logs:', error);
      res.status(500).json({ error: 'Failed to fetch webhook logs' });
    }
  });

  // Get webhook payloads - Admin only
  app.get('/api/admin/webhook-payloads', requireAdmin, async (req, res) => {
    try {
      const result = await db.execute(sql`
        SELECT 
          id,
          payload,
          event_type,
          resource_type,
          shipment_number,
          container_number,
          status,
          source_ip,
          user_agent,
          processing_time_ms,
          created_at
        FROM webhook_payloads 
        ORDER BY created_at DESC
        LIMIT 100
      `);
      res.json(result.rows);
    } catch (error) {
      console.error('Error fetching webhook payloads:', error);
      res.status(500).json({ error: 'Failed to fetch webhook payloads' });
    }
  });

  // Get all containers (shipments) - Admin only
  app.get('/api/admin/containers', requireAdmin, async (req, res) => {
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
  
  // Get debugging info about containers without events - Admin only
  app.get('/api/admin/containers/debug', requireAdmin, async (req, res) => {
    try {
      // Get containers without events
      const containersWithoutEventsResult = await db.execute(sql`
        SELECT 
          c.id,
          c.shipment_id,
          c.container_number,
          c.bol_number,
          c.customer_name,
          c.shipping_line_name,
          c.pol_port_name,
          c.pod_port_name,
          c.pod_eta_at,
          c.status
        FROM containers c
        LEFT JOIN container_events ce ON c.id = ce.container_id
        WHERE ce.container_id IS NULL
        ORDER BY c.pod_eta_at DESC
        LIMIT 100
      `);
      
      // Get total count of containers without events
      const countResult = await db.execute(sql`
        SELECT COUNT(*) as count_without_events
        FROM containers c
        LEFT JOIN container_events ce ON c.id = ce.container_id
        WHERE ce.container_id IS NULL
      `);
      
      // Get total containers count
      const totalResult = await db.execute(sql`
        SELECT COUNT(*) as total_containers
        FROM containers
      `);
      
      // Get containers with events count  
      const withEventsResult = await db.execute(sql`
        SELECT COUNT(DISTINCT container_id) as containers_with_events
        FROM container_events
      `);
      
      // Get shipping line breakdown
      const shippingLineBreakdownResult = await db.execute(sql`
        SELECT 
          c.shipping_line_name,
          COUNT(*) as containers_without_events
        FROM containers c
        LEFT JOIN container_events ce ON c.id = ce.container_id
        WHERE ce.container_id IS NULL
        AND c.shipping_line_name IS NOT NULL
        GROUP BY c.shipping_line_name
        ORDER BY containers_without_events DESC
        LIMIT 10
      `);
      
      // Parse numeric values safely
      const totalContainers = parseInt((totalResult.rows[0] as any).total_containers) || 0;
      const containersWithEvents = parseInt((withEventsResult.rows[0] as any).containers_with_events) || 0;
      const containersWithoutEvents = parseInt((countResult.rows[0] as any).count_without_events) || 0;
      const percentageWithoutEvents = totalContainers > 0 
        ? Math.round((containersWithoutEvents / totalContainers) * 100)
        : 0;

      res.json({
        containersWithoutEvents: containersWithoutEventsResult.rows,
        statistics: {
          totalContainers,
          containersWithEvents,
          containersWithoutEvents,
          percentageWithoutEvents
        },
        shippingLineBreakdown: shippingLineBreakdownResult.rows.map((line: any) => ({
          ...line,
          containers_without_events: parseInt(line.containers_without_events) || 0
        }))
      });
    } catch (error) {
      console.error('Error fetching debug info:', error);
      res.status(500).json({ error: 'Failed to fetch debug info' });
    }
  });
  
  // Get shipment details with containers and events
  app.get('/api/shipments/:id', async (req, res) => {
    try {
      const { id } = req.params;
      
      // First try to get the shipment data from the shipments table
      let shipmentResult = await db.execute(sql`
        SELECT * FROM shipments 
        WHERE id = ${id} OR mbl = ${id}
      `);
      
      // Get all containers for this shipment
      const containersResult = await db.execute(sql`
        SELECT * FROM containers 
        WHERE shipment_id = ${id} OR bol_number = ${id}
      `);
      
      if (containersResult.rows.length === 0 && shipmentResult.rows.length === 0) {
        return res.status(404).json({ error: 'Shipment not found' });
      }
      
      // Get all events for these containers - Fixed to use container_id 
      const containerIds = containersResult.rows.map(c => (c as any).id);
      let eventsResult = { rows: [] };
      if (containerIds.length > 0) {
        eventsResult = await db.execute(sql`
          SELECT * FROM container_events 
          WHERE container_id IN (${sql.join(containerIds.map(id => sql`${id}`), sql`, `)})
          ORDER BY timestamp DESC
        `);
      }
      
      // Analyze route from events
      const route = analyzeShipmentRoute(eventsResult.rows);
      
      // Extract current terminal from most recent relevant event
      let currentTerminal = null;
      for (const event of eventsResult.rows) {
        const evt = event as any;
        if (evt.terminal) {
          currentTerminal = evt.terminal;
          break;
        }
        // Also check raw_data for terminal info
        if (evt.raw_data && typeof evt.raw_data === 'object') {
          const attributes = evt.raw_data.attributes || evt.raw_data;
          if (attributes.terminal?.name) {
            currentTerminal = attributes.terminal.name;
            break;
          }
        }
      }
      
      // Get ETA with fallback logic
      let eta = null;
      // First check shipment for ETA
      if (shipmentResult.rows[0]) {
        const shipment = shipmentResult.rows[0] as any;
        eta = shipment.eta || shipment.pod_eta_at || shipment.destination_eta_at || null;
      }
      // Fallback to container ETA if available
      if (!eta) {
        for (const container of containersResult.rows) {
          const c = container as any;
          if (c.pod_eta_at) {
            eta = c.pod_eta_at;
            break;
          }
        }
      }
      
      res.json({
        shipment: shipmentResult.rows[0] || null,
        containers: containersResult.rows,
        events: eventsResult.rows,
        route: route,
        currentTerminal: currentTerminal,
        eta: eta
      });
    } catch (error) {
      console.error('Error fetching shipment details:', error);
      res.status(500).json({ error: 'Failed to fetch shipment details' });
    }
  });
  
  // Refresh shipment containers from Terminal49 API
  app.post('/api/shipments/:mbl/refresh', requireAdmin, async (req, res) => {
    try {
      const { mbl } = req.params;
      
      addLog({
        timestamp: new Date(),
        type: 'api',
        message: `Starting refresh for MBL: ${mbl}`
      });
      
      // Call Terminal49 client to refresh container data
      const result = await terminal49Client.refreshShipmentContainers(mbl);
      
      addLog({
        timestamp: new Date(),
        type: 'api',
        message: `Refresh completed for MBL ${mbl}: ${result.message}`
      });
      
      res.json({
        success: true,
        containersUpdated: result.containersUpdated,
        message: result.message
      });
    } catch (error) {
      addLog({
        timestamp: new Date(),
        type: 'error',
        message: `Failed to refresh MBL ${req.params.mbl}: ${error}`
      });
      console.error('Error refreshing shipment containers:', error);
      res.status(500).json({ 
        error: 'Failed to refresh shipment containers',
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });
  
  // Refresh ALL shipment containers from Terminal49 API
  app.post('/api/shipments/refresh-all', requireAdmin, async (req, res) => {
    try {
      addLog({
        timestamp: new Date(),
        type: 'import',
        message: 'Starting full refresh of all shipments from Terminal49 API'
      });
      
      // Call Terminal49 client to refresh all container data
      const result = await terminal49Client.refreshAllShipmentsData();
      
      addLog({
        timestamp: new Date(),
        type: 'import',
        message: `Full refresh completed: ${result.shipmentsProcessed} shipments, ${result.containersUpdated} containers updated`
      });
      
      res.json({
        success: true,
        shipmentsProcessed: result.shipmentsProcessed,
        containersUpdated: result.containersUpdated,
        errors: result.errors,
        message: result.message
      });
    } catch (error) {
      addLog({
        timestamp: new Date(),
        type: 'error',
        message: `Failed to refresh all shipments: ${error}`
      });
      console.error('Error refreshing all shipments:', error);
      res.status(500).json({ 
        error: 'Failed to refresh all shipments',
        details: error instanceof Error ? error.message : String(error)
      });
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

  // Get all tags from tags table
  app.get('/api/admin/all-tags', async (req, res) => {
    try {
      const tags = await storage.getAllTags();
      res.json(tags);
    } catch (error) {
      console.error('Error fetching tags:', error);
      res.status(500).json({ error: 'Failed to fetch tags' });
    }
  });

  // Create a new tag
  app.post('/api/admin/tags', async (req, res) => {
    try {
      const { name, description } = req.body;
      const tag = await storage.createTag({ name, description });
      res.json(tag);
    } catch (error) {
      console.error('Error creating tag:', error);
      res.status(500).json({ error: 'Failed to create tag' });
    }
  });

  // Delete tag
  app.delete('/api/admin/tags/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteTag(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting tag:', error);
      res.status(500).json({ error: 'Failed to delete tag' });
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
  app.get('/api/containers', requireAuth, async (req, res) => {
    try {
      // Use authenticated user from middleware
      const user = req.user;
      let userTags: string[] = [];
      
      // Apply tag filtering for non-admin users
      if (user && user.role !== 'admin') {
        // Get user's assigned tags for non-admin users
        const tags = await storage.getUserTags(user.id);
        userTags = tags.map(tag => tag.name);
        
        // If user has no tags assigned, return empty array
        if (userTags.length === 0) {
          console.log(`[API] User ${user.email} has no tags assigned, returning empty results`);
          return res.json([]);
        }
      }
      // Admin users see all containers (userTags remains empty)
      
      // Filter for truly active containers only based on multiple criteria:
      // 1. Not delivered (pod_full_out_at IS NULL)
      // 2. Has recent activity OR future ETA
      // 3. Exclude old arrivals (more than 14 days ago)
      // 4. Filter by user tags if applicable
      let query;
      
      if (userTags.length > 0) {
        // Build tag filter conditions for user-specific query
        const tagConditions = userTags.map(tag => `c.tags LIKE '%${tag}%'`).join(' OR ');
        
        query = `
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
              c.holds_at_pod_terminal,
              s.reference_numbers,
              MAX(ce.timestamp) as last_event
            FROM containers c
            LEFT JOIN container_events ce ON ce.container_id = c.id
            LEFT JOIN shipments s ON c.shipment_id = s.id
            WHERE c.tags IS NOT NULL
              AND c.status != 'empty_terminated'
              AND (c.pod_full_out_at IS NULL OR (c.pod_full_out_at != '' AND c.pod_full_out_at::timestamp > NOW() - INTERVAL '30 days'))
              AND (c.empty_terminated_at IS NULL OR (c.empty_terminated_at != '' AND c.empty_terminated_at::timestamp > NOW() - INTERVAL '30 days'))
              AND (${tagConditions})
            GROUP BY c.id, c.shipment_id, c.bol_number, c.container_number, c.customer_name,
                     c.tags, c.shipping_line_name, c.pol_port_name, c.pod_port_name,
                     c.destination_name, c.pod_eta_at, c.status, c.equipment_type,
                     c.last_free_day_on, c.pickup_appointment_at, c.available_for_pickup, c.pod_ata_at,
                     c.holds_at_pod_terminal, s.reference_numbers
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
            available_for_pickup,
            holds_at_pod_terminal,
            reference_numbers
          FROM active_containers
          WHERE (
            pod_ata_at IS NULL
            OR (pod_ata_at IS NOT NULL AND pod_ata_at::timestamp > NOW() - INTERVAL '30 days')
            OR (pod_eta_at IS NOT NULL AND pod_eta_at::timestamp > NOW())
            OR (last_event IS NOT NULL AND last_event::timestamp > NOW() - INTERVAL '60 days')
          )
          ORDER BY pod_eta_at DESC
          LIMIT 200
        `;
      } else {
        // No tag filtering needed (admin or no user specified)
        query = `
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
              c.holds_at_pod_terminal,
              s.reference_numbers,
              MAX(ce.timestamp) as last_event
            FROM containers c
            LEFT JOIN container_events ce ON ce.container_id = c.id
            LEFT JOIN shipments s ON c.shipment_id = s.id
            WHERE c.tags IS NOT NULL
              AND c.status != 'empty_terminated'
              AND (c.pod_full_out_at IS NULL OR (c.pod_full_out_at != '' AND c.pod_full_out_at::timestamp > NOW() - INTERVAL '30 days'))
              AND (c.empty_terminated_at IS NULL OR (c.empty_terminated_at != '' AND c.empty_terminated_at::timestamp > NOW() - INTERVAL '30 days'))
            GROUP BY c.id, c.shipment_id, c.bol_number, c.container_number, c.customer_name,
                     c.tags, c.shipping_line_name, c.pol_port_name, c.pod_port_name,
                     c.destination_name, c.pod_eta_at, c.status, c.equipment_type,
                     c.last_free_day_on, c.pickup_appointment_at, c.available_for_pickup, c.pod_ata_at,
                     c.holds_at_pod_terminal, s.reference_numbers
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
            available_for_pickup,
            holds_at_pod_terminal,
            reference_numbers
          FROM active_containers
          WHERE (
            pod_ata_at IS NULL
            OR (pod_ata_at IS NOT NULL AND pod_ata_at::timestamp > NOW() - INTERVAL '30 days')
            OR (pod_eta_at IS NOT NULL AND pod_eta_at::timestamp > NOW())
            OR (last_event IS NOT NULL AND last_event::timestamp > NOW() - INTERVAL '60 days')
          )
          ORDER BY pod_eta_at DESC
          LIMIT 200
        `;
      }
      
      const result = await db.execute(sql.raw(query));
      
      console.log(`[API] Returning ${result.rows.length} containers${userTags.length > 0 ? ' (filtered by user tags)' : ''}`);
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

  // Export all container data to CSV in Terminal49 format
  app.get('/api/export/containers', async (req, res) => {
    try {
      // Get ALL container data (not just active ones)
      const result = await db.execute(sql`
        SELECT 
          container_number,
          bol_number,
          equipment_type,
          shipping_line_name,
          pol_port_name,
          pod_port_name,
          pod_eta_at,
          pod_ata_at,
          pod_full_out_at,
          empty_terminated_at,
          holds_at_pod_terminal,
          fees_at_pod_terminal,
          pod_terminal,
          ref_numbers,
          available_for_pickup,
          last_free_day_on,
          pickup_appointment_at,
          pod_discharged_at,
          status
        FROM containers
        WHERE tags IS NOT NULL
        ORDER BY pod_eta_at DESC, bol_number, container_number
      `);

      // Convert to CSV format matching Terminal49 structure
      const containers = result.rows;
      
      // Helper function to parse holds data
      const parseHolds = (holdsStr: string) => {
        const holds = {
          freight: 'No',
          customs: 'No', 
          usda: 'No',
          vacis: 'No',
          other: 'No',
          tmf: 'No'
        };
        
        if (!holdsStr) return holds;
        
        const lowerHolds = holdsStr.toLowerCase();
        if (lowerHolds.includes('freight')) holds.freight = 'Yes';
        if (lowerHolds.includes('customs')) holds.customs = 'Yes';
        if (lowerHolds.includes('usda')) holds.usda = 'Yes';
        if (lowerHolds.includes('vacis')) holds.vacis = 'Yes';
        if (lowerHolds.includes('tmf')) holds.tmf = 'Yes';
        if (lowerHolds.includes('other') || (holdsStr && !Object.values(holds).includes('Yes'))) holds.other = 'Yes';
        
        return holds;
      };

      // Helper function to parse fees data
      const parseFees = (feesStr: string) => {
        return {
          demurrage: '',
          extendedDwellTime: '',
          exam: '',
          other: '',
          total: ''
        };
      };

      // Helper function to calculate days since full out
      const calculateDaysSinceFullOut = (fullOutDate: string) => {
        if (!fullOutDate) return '';
        const fullOut = new Date(fullOutDate);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - fullOut.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays.toString();
      };

      // Terminal49 format headers
      const headers = [
        'Container',
        'Shipment', 
        'Equipment',
        'Shipping line',
        'POL',
        'POD',
        'POD Arrival',
        'POD Holds: freight',
        'POD Holds: customs',
        'POD Holds: USDA',
        'POD Holds: VACIS',
        'POD Holds: other',
        'POD Holds: TMF',
        'POD Fees (type): Demurrage',
        'POD Fees (type): Extended dwell time',
        'POD Fees (type): Exam',
        'POD Fees (type): Other',
        'POD Fees (type): Total',
        'POD Terminal',
        'Ref numbers',
        'POD Yard Location',
        'Empty Returned',
        'POD ETA',
        'POD LFD',
        'POD Availability',
        'POD Days since Full Out',
        'Terminal LFD',
        'POD ATA',
        'Rail LFD',
        'IND',
        'POD Rail Departed',
        'IND Full Out',
        'IND Unloaded',
        'Status'
      ];

      // Create CSV content
      let csvContent = headers.join(',') + '\n';
      
      containers.forEach(container => {
        const holds = parseHolds((container as any).holds_at_pod_terminal);
        const fees = parseFees((container as any).fees_at_pod_terminal);
        const daysSinceFullOut = calculateDaysSinceFullOut((container as any).pod_full_out_at);
        
        const row = [
          container.container_number || '',                    // Container
          container.bol_number || '',                          // Shipment
          container.equipment_type || '',                      // Equipment
          container.shipping_line_name || '',                  // Shipping line
          container.pol_port_name || '',                       // POL
          container.pod_port_name || '',                       // POD
          container.pod_ata_at || container.pod_eta_at || '',  // POD Arrival
          holds.freight,                                       // POD Holds: freight
          holds.customs,                                       // POD Holds: customs
          holds.usda,                                          // POD Holds: USDA
          holds.vacis,                                         // POD Holds: VACIS
          holds.other,                                         // POD Holds: other
          holds.tmf,                                           // POD Holds: TMF
          fees.demurrage,                                      // POD Fees (type): Demurrage
          fees.extendedDwellTime,                             // POD Fees (type): Extended dwell time
          fees.exam,                                           // POD Fees (type): Exam
          fees.other,                                          // POD Fees (type): Other
          fees.total,                                          // POD Fees (type): Total
          container.pod_terminal || '',                        // POD Terminal
          container.ref_numbers || '',                         // Ref numbers
          '',                                                  // POD Yard Location
          container.empty_terminated_at || '',                 // Empty Returned
          container.pod_eta_at || '',                          // POD ETA
          container.last_free_day_on || '',                    // POD LFD
          container.available_for_pickup ? 'Avail' : 'N/A',   // POD Availability
          daysSinceFullOut,                                    // POD Days since Full Out
          '',                                                  // Terminal LFD
          container.pod_ata_at || '',                          // POD ATA
          '',                                                  // Rail LFD
          '',                                                  // IND
          '',                                                  // POD Rail Departed
          container.pod_full_out_at || '',                     // IND Full Out
          container.pod_discharged_at || '',                   // IND Unloaded
          container.status || ''                               // Status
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
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5) + 'Z';
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="containers-${timestamp}.csv"`);
      
      console.log(`[API] Exporting ${containers.length} containers to CSV in Terminal49 format`);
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
      const { shipments, containers } = await terminal49Client.fetchAllShipments();
      console.log(`[IMPORT] Fetched ${shipments.length} shipments from Terminal49`);
      
      // Import them to database
      const result = await terminal49Client.importShipmentsToDatabase({ shipments, containers });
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
        details: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // Fetch and populate events for all containers
  app.post('/api/import/events', async (req, res) => {
    try {
      console.log('[EVENTS] Starting event import for all containers...');
      
      // Get count of remaining containers
      const countResult = await db.execute(sql`
        SELECT COUNT(*) as remaining_count
        FROM containers c
        LEFT JOIN container_events ce ON c.id = ce.container_id
        WHERE c.id IS NOT NULL 
        AND ce.container_id IS NULL
      `);
      
      const remainingCount = (countResult.rows[0] as any).remaining_count;
      console.log(`[EVENTS] ${remainingCount} containers remaining without events`);
      
      if (remainingCount === 0) {
        return res.json({
          success: true,
          message: 'All containers already have events imported',
          containersProcessed: 0,
          eventsImported: 0,
          remainingContainers: 0
        });
      }
      
      // Get all containers from database that don't have events yet
      const containersResult = await db.execute(sql`
        SELECT c.id, c.container_number, c.shipment_id 
        FROM containers c
        LEFT JOIN container_events ce ON c.id = ce.container_id
        WHERE c.id IS NOT NULL 
        AND ce.container_id IS NULL
        LIMIT 100
      `);
      
      const containers = containersResult.rows;
      console.log(`[EVENTS] Found ${containers.length} containers to process`);
      
      let eventsImported = 0;
      let containersProcessed = 0;
      
      for (const container of containers) {
        try {
          console.log(`[EVENTS] Fetching events for container ${container.container_number || String(container.id)}...`);
          
          // Fetch events from Terminal49
          const events = await terminal49Client.fetchContainerEvents(String(container.id));
          
          // Insert events into database
          for (const event of events) {
            const eventAttributes = event.attributes || {};
            
            try {
              await db.execute(sql`
                INSERT INTO container_events (
                  id, container_id, shipment_id, event_type, description,
                  location, timestamp, vessel_name, voyage_number, terminal,
                  raw_data
                ) VALUES (
                  ${event.id},
                  ${container.id},
                  ${container.shipment_id},
                  ${eventAttributes.event || eventAttributes.event_type || 'unknown'},
                  ${terminal49Client.getEventDescription(eventAttributes.event || eventAttributes.event_type || 'unknown')},
                  ${eventAttributes.location || ''},
                  ${eventAttributes.timestamp ? new Date(eventAttributes.timestamp) : null},
                  ${eventAttributes.vessel?.name || ''},
                  ${eventAttributes.vessel?.voyage_number || ''},
                  ${eventAttributes.terminal?.name || ''},
                  ${JSON.stringify(eventAttributes)}
                ) ON CONFLICT (id) DO UPDATE SET
                  event_type = EXCLUDED.event_type,
                  description = EXCLUDED.description,
                  location = EXCLUDED.location,
                  timestamp = EXCLUDED.timestamp,
                  vessel_name = EXCLUDED.vessel_name,
                  voyage_number = EXCLUDED.voyage_number,
                  terminal = EXCLUDED.terminal,
                  raw_data = EXCLUDED.raw_data
              `);
              eventsImported++;
            } catch (eventError) {
              console.warn(`[EVENTS] Failed to insert event ${event.id}:`, eventError);
            }
          }
          
          containersProcessed++;
          console.log(`[EVENTS] Processed container ${container.container_number || container.id}: ${events.length} events`);
        } catch (containerError) {
          console.error(`[EVENTS] Error processing container ${container.id}:`, containerError);
        }
      }
      
      console.log(`[EVENTS] Event import completed: ${eventsImported} events imported for ${containersProcessed} containers`);
      
      // Get updated count of remaining containers
      const finalCountResult = await db.execute(sql`
        SELECT COUNT(*) as remaining_count
        FROM containers c
        LEFT JOIN container_events ce ON c.id = ce.container_id
        WHERE c.id IS NOT NULL 
        AND ce.container_id IS NULL
      `);
      
      const finalRemainingCount = (finalCountResult.rows[0] as any).remaining_count;
      
      res.json({
        success: true,
        message: finalRemainingCount > 0 
          ? `Batch completed. ${finalRemainingCount} containers still need events. Run import again.`
          : 'All containers now have events imported!',
        eventsImported,
        containersProcessed,
        remainingContainers: finalRemainingCount
      });
    } catch (error) {
      console.error('[EVENTS] Error during event import:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Event import failed', 
        details: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // Database viewer endpoints
  app.get('/api/database/tables', async (req, res) => {
    try {
      const result = await db.execute(sql`
        SELECT 
          schemaname,
          relname as table_name,
          n_tup_ins as inserts,
          n_tup_upd as updates,
          n_tup_del as deletes,
          n_live_tup as row_count
        FROM pg_stat_user_tables 
        WHERE schemaname = 'public'
        ORDER BY relname
      `);
      
      res.json(result.rows);
    } catch (error) {
      console.error('Error fetching database tables:', error);
      res.status(500).json({ error: 'Failed to fetch database tables' });
    }
  });

  app.get('/api/database/table-data', async (req, res) => {
    try {
      const { table, limit = 50 } = req.query;
      
      if (!table || typeof table !== 'string') {
        return res.status(400).json({ error: 'Table name is required' });
      }

      // Validate table name to prevent SQL injection
      const validTables = ['users', 'shipments', 'containers', 'container_events', 'portals', 'user_portal_access', 'sessions', 'webhook_events', 'activity_logs', 'tags', 'user_tag_access'];
      if (!validTables.includes(table)) {
        return res.status(400).json({ error: 'Invalid table name' });
      }

      // Get column information
      const columnsResult = await db.execute(sql.raw(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = '${table}'
        ORDER BY ordinal_position
      `));

      const columns = columnsResult.rows.map((row: any) => row.column_name);

      // Get table data with limit
      const dataResult = await db.execute(sql.raw(`
        SELECT * FROM ${table}
        ORDER BY 
          CASE 
            WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = '${table}' AND column_name = 'created_at') 
            THEN created_at 
            ELSE NULL 
          END DESC,
          CASE 
            WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = '${table}' AND column_name = 'updated_at') 
            THEN updated_at 
            ELSE NULL 
          END DESC
        LIMIT ${Number(limit)}
      `));

      res.json({
        columns,
        rows: dataResult.rows
      });
    } catch (error) {
      console.error('Error fetching table data:', error);
      res.status(500).json({ error: 'Failed to fetch table data' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}