import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";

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

export function registerRoutes(app: Express): Server {
  // API Routes
  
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
      const uniqueTags = [...new Set(tags)];
      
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
  
  // Get containers filtered by user's tags
  app.get('/api/containers', async (req, res) => {
    try {
      // For now, return all containers
      // Later, filter by user's assigned tags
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
        WHERE tags IS NOT NULL
        ORDER BY pod_eta_at DESC
        LIMIT 200
      `);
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

  const httpServer = createServer(app);
  return httpServer;
}