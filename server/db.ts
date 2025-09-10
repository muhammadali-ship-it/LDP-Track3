import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

neonConfig.webSocketConstructor = ws;

const DATABASE_URL = process.env.DATABASE_URL || process.env.REPLIT_DB_URL;

if (!DATABASE_URL) {
  throw new Error(
    "DATABASE_URL or REPLIT_DB_URL must be set. Did you forget to provision a database?",
  );
}

// Configure the connection pool with proper settings for serverless environments
export const pool = new Pool({ 
  connectionString: DATABASE_URL,
  // Connection pool settings for better reliability
  max: 20,  // Maximum number of connections in the pool
  idleTimeoutMillis: 30000,  // Close idle connections after 30 seconds
  connectionTimeoutMillis: 10000,  // Timeout for new connections after 10 seconds
  maxUses: 7500,  // Maximum number of times a connection can be used
  allowExitOnIdle: true,  // Allow the pool to close all connections when idle
});

// Add error handling for the pool
pool.on('error', (err) => {
  console.error('Database pool error:', err);
});

export const db = drizzle({ client: pool, schema });