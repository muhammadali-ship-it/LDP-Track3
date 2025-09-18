import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  boolean,
  text,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// Users table for authentication and access control
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  name: varchar("name"),
  role: varchar("role").default('user'), // admin or user
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Tags table for organizing shipments
export const tags = pgTable("tags", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull().unique(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTagSchema = createInsertSchema(tags).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTag = z.infer<typeof insertTagSchema>;
export type Tag = typeof tags.$inferSelect;

// User tag access - which tags a user can see
export const userTagAccess = pgTable("user_tag_access", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  tagId: varchar("tag_id").notNull().references(() => tags.id, { onDelete: 'cascade' }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_user_tag_user").on(table.userId),
  index("idx_user_tag_tag").on(table.tagId),
]);

export const insertUserTagAccessSchema = createInsertSchema(userTagAccess).omit({ id: true, createdAt: true });
export type InsertUserTagAccess = z.infer<typeof insertUserTagAccessSchema>;
export type UserTagAccess = typeof userTagAccess.$inferSelect;

// Shipments table
export const shipments = pgTable("shipments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mbl: varchar("mbl").unique().notNull(),
  tags: text("tags").array(), // Array of tags for this shipment
  reference_numbers: text("reference_numbers").array(), // Array of reference numbers for this shipment
  origin: varchar("origin"),
  destination: varchar("destination"),
  status: varchar("status"),
  eta: timestamp("eta"),
  vesselName: varchar("vessel_name"),
  voyageNumber: varchar("voyage_number"),
  customerReference: varchar("customer_reference"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_shipment_mbl").on(table.mbl),
  index("idx_shipment_tags").on(table.tags),
]);

export const insertShipmentSchema = createInsertSchema(shipments).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertShipment = z.infer<typeof insertShipmentSchema>;
export type Shipment = typeof shipments.$inferSelect;

// Containers table - matches Terminal49 structure
export const containers = pgTable("containers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shipment_id: text("shipment_id"),
  bol_number: text("bol_number"),
  normalized_number: text("normalized_number"),
  customer_name: text("customer_name"),
  ref_numbers: text("ref_numbers"), // JSON array as text
  tags: text("tags"), // JSON array as text
  shipping_line_name: text("shipping_line_name"),
  shipping_line_scac: text("shipping_line_scac"),
  shipping_line_short_name: text("shipping_line_short_name"),
  pol_port_name: text("pol_port_name"),
  pol_port_locode: text("pol_port_locode"),
  pol_etd_at: text("pol_etd_at"),
  pol_atd_at: text("pol_atd_at"),
  pol_original_etd_at: text("pol_original_etd_at"),
  pol_timezone: text("pol_timezone"),
  pod_port_name: text("pod_port_name"),
  pod_port_locode: text("pod_port_locode"),
  pod_eta_at: text("pod_eta_at"),
  pod_ata_at: text("pod_ata_at"),
  pod_original_eta_at: text("pod_original_eta_at"),
  pod_timezone: text("pod_timezone"),
  pod_vessel_imo: text("pod_vessel_imo"),
  pod_vessel_name: text("pod_vessel_name"),
  pod_voyage_number: text("pod_voyage_number"),
  destination_name: text("destination_name"),
  destination_locode: text("destination_locode"),
  destination_eta_at: text("destination_eta_at"),
  destination_ata_at: text("destination_ata_at"),
  destination_original_eta_at: text("destination_original_eta_at"),
  destination_timezone: text("destination_timezone"),
  container_number: text("container_number"),
  equipment_type: text("equipment_type"),
  status: text("status"),
  pol: text("pol"),
  pod: text("pod"),
  pod_arrival: text("pod_arrival"),
  pod_holds: text("pod_holds"),
  pod_fees: text("pod_fees"),
  pod_terminal: text("pod_terminal"),
  shipment_tags: text("shipment_tags"),
  is_actively_tracked: boolean("is_actively_tracked").default(false),
  pickup_lfd: text("pickup_lfd"),
  pickup_appointment_at: text("pickup_appointment_at"),
  available_for_pickup: boolean("available_for_pickup"),
  holds_at_pod_terminal: text("holds_at_pod_terminal"), // JSON array as text - THIS IS THE KEY FIELD
  last_free_day_on: text("last_free_day_on"),
  empty_terminated_at: text("empty_terminated_at"),
  fees_at_pod_terminal: text("fees_at_pod_terminal"),
  pod_discharged_at: text("pod_discharged_at"),
  final_destination_full_out_at: text("final_destination_full_out_at"),
  pod_full_out_at: text("pod_full_out_at"),
  availability_known: boolean("availability_known"),
  current_location_id: text("current_location_id"),
  current_location_type: text("current_location_type"),
  transport_events: text("transport_events"),
}, (table) => [
  index("idx_container_bol").on(table.bol_number),
  index("idx_container_number").on(table.container_number),
]);

export const insertContainerSchema = createInsertSchema(containers).omit({ id: true });
export type InsertContainer = z.infer<typeof insertContainerSchema>;
export type Container = typeof containers.$inferSelect;

// Container events table - for tracking container status updates
export const containerEvents = pgTable("container_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  container_id: varchar("container_id").notNull(),
  shipment_id: varchar("shipment_id"),
  event_type: varchar("event_type"),
  description: text("description"),
  location: varchar("location"),
  timestamp: timestamp("timestamp"),
  vessel_name: varchar("vessel_name"),
  voyage_number: varchar("voyage_number"),
  terminal: varchar("terminal"),
  raw_data: text("raw_data"),
  created_at: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_container_events_container").on(table.container_id),
  index("idx_container_events_shipment").on(table.shipment_id),
  index("idx_container_events_timestamp").on(table.timestamp),
]);

export const insertContainerEventSchema = createInsertSchema(containerEvents).omit({ id: true, created_at: true });
export type InsertContainerEvent = z.infer<typeof insertContainerEventSchema>;
export type ContainerEvent = typeof containerEvents.$inferSelect;

// Admin logs table for persistent logging
export const adminLogs = pgTable("admin_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  type: varchar("type").notNull(), // 'api', 'webhook', 'import', 'error'
  method: varchar("method"), // HTTP method for API logs
  path: text("path"), // API path or webhook endpoint
  status: integer("status"), // HTTP status code
  message: text("message").notNull(),
  data: jsonb("data"), // Additional log data as JSON
  user_id: varchar("user_id"), // Optional user who triggered the action
  created_at: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_admin_logs_timestamp").on(table.timestamp),
  index("idx_admin_logs_type").on(table.type),
  index("idx_admin_logs_user").on(table.user_id),
]);

export const insertAdminLogSchema = createInsertSchema(adminLogs).omit({ id: true, created_at: true });
export type InsertAdminLog = z.infer<typeof insertAdminLogSchema>;
export type AdminLog = typeof adminLogs.$inferSelect;

// Webhook payloads table for storing complete Terminal49 webhook data
export const webhookPayloads = pgTable("webhook_payloads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  payload: jsonb("payload").notNull(), // Complete JSON payload from Terminal49
  event_type: varchar("event_type"), // Extracted event type
  resource_type: varchar("resource_type"), // container, shipment, transport_event
  shipment_number: varchar("shipment_number"), // Extracted shipment/BOL number
  container_number: varchar("container_number"), // Extracted container number
  status: varchar("status"), // Extracted status if available
  source_ip: varchar("source_ip"), // IP address of webhook sender
  user_agent: text("user_agent"), // User agent of webhook sender
  processing_time_ms: integer("processing_time_ms"), // How long processing took
  created_at: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_webhook_payloads_created").on(table.created_at),
  index("idx_webhook_payloads_event_type").on(table.event_type),
  index("idx_webhook_payloads_container").on(table.container_number),
  index("idx_webhook_payloads_shipment").on(table.shipment_number),
]);

export const insertWebhookPayloadSchema = createInsertSchema(webhookPayloads).omit({ id: true, created_at: true });
export type InsertWebhookPayload = z.infer<typeof insertWebhookPayloadSchema>;
export type WebhookPayload = typeof webhookPayloads.$inferSelect;

// AI Predictive Analytics Tables
export const delayPredictions = pgTable("delay_predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shipment_id: varchar("shipment_id").notNull(),
  container_number: varchar("container_number"),
  predicted_delay_hours: integer("predicted_delay_hours").notNull(),
  confidence_score: integer("confidence_score").notNull(), // 0 to 100 (percentage)
  risk_factors: jsonb("risk_factors"), // Array of factors contributing to delay
  original_eta: timestamp("original_eta"),
  predicted_eta: timestamp("predicted_eta"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_delay_predictions_shipment").on(table.shipment_id),
  index("idx_delay_predictions_container").on(table.container_number),
  index("idx_delay_predictions_created").on(table.created_at),
]);

export const routeOptimizations = pgTable("route_optimizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  origin_port: varchar("origin_port").notNull(),
  destination_port: varchar("destination_port").notNull(),
  recommended_route: jsonb("recommended_route").notNull(), // Array of ports/waypoints
  estimated_transit_days: integer("estimated_transit_days"),
  estimated_cost_usd: integer("estimated_cost_usd"), // Cost in cents
  reliability_score: integer("reliability_score"), // 0 to 100 (percentage)
  alternative_routes: jsonb("alternative_routes"), // Array of alternative route options
  factors_considered: jsonb("factors_considered"), // Weather, congestion, fuel costs, etc.
  created_at: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_route_optimizations_origin").on(table.origin_port),
  index("idx_route_optimizations_destination").on(table.destination_port),
  index("idx_route_optimizations_created").on(table.created_at),
]);

export const analyticsInsights = pgTable("analytics_insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  insight_type: varchar("insight_type").notNull(), // 'delay_pattern', 'route_efficiency', 'carrier_performance'
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  impact_score: integer("impact_score"), // 0 to 100 (percentage)
  data_points: jsonb("data_points"), // Supporting data for the insight
  recommendations: jsonb("recommendations"), // Array of actionable recommendations
  date_range_start: timestamp("date_range_start"),
  date_range_end: timestamp("date_range_end"),
  created_at: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_analytics_insights_type").on(table.insight_type),
  index("idx_analytics_insights_impact").on(table.impact_score),
  index("idx_analytics_insights_created").on(table.created_at),
]);

export const mlModelMetadata = pgTable("ml_model_metadata", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  model_name: varchar("model_name").notNull(),
  model_version: varchar("model_version").notNull(),
  model_type: varchar("model_type").notNull(), // 'delay_prediction', 'route_optimization'
  accuracy_metrics: jsonb("accuracy_metrics"),
  training_data_size: integer("training_data_size"),
  last_trained_at: timestamp("last_trained_at"),
  is_active: boolean("is_active").default(false),
  created_at: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ml_model_metadata_type").on(table.model_type),
  index("idx_ml_model_metadata_active").on(table.is_active),
  index("idx_ml_model_metadata_created").on(table.created_at),
]);

// Insert schemas and types for AI tables
export const insertDelayPredictionSchema = createInsertSchema(delayPredictions).omit({ id: true, created_at: true, updated_at: true });
export type InsertDelayPrediction = z.infer<typeof insertDelayPredictionSchema>;
export type DelayPrediction = typeof delayPredictions.$inferSelect;

export const insertRouteOptimizationSchema = createInsertSchema(routeOptimizations).omit({ id: true, created_at: true });
export type InsertRouteOptimization = z.infer<typeof insertRouteOptimizationSchema>;
export type RouteOptimization = typeof routeOptimizations.$inferSelect;

export const insertAnalyticsInsightSchema = createInsertSchema(analyticsInsights).omit({ id: true, created_at: true });
export type InsertAnalyticsInsight = z.infer<typeof insertAnalyticsInsightSchema>;
export type AnalyticsInsight = typeof analyticsInsights.$inferSelect;

export const insertMlModelMetadataSchema = createInsertSchema(mlModelMetadata).omit({ id: true, created_at: true });
export type InsertMlModelMetadata = z.infer<typeof insertMlModelMetadataSchema>;
export type MlModelMetadata = typeof mlModelMetadata.$inferSelect;

// Session storage table for authentication
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);