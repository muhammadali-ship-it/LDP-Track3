import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { nanoid } from "nanoid";

export const roleEnum = pgEnum('role', ['admin', 'user', 'manager']);
export const statusEnum = pgEnum('status', ['active', 'inactive', 'pending', 'disabled']);
export const containerStatusEnum = pgEnum('container_status', ['active', 'hold', 'customs', 'delivered', 'in_transit']);
export const equipmentTypeEnum = pgEnum('equipment_type', ['20_DH', '20_DS', '40_DH', '40_DS', '40_HC', '45_HC']);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  googleId: text("google_id").unique(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  avatar: text("avatar"),
  role: roleEnum("role").default('user').notNull(),
  status: statusEnum("status").default('active').notNull(),
  terminal49Url: text("terminal49_url"), // Secure storage for user-specific Terminal 49 dashboard URL
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const portals = pgTable("portals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  url: text("url").notNull(),
  icon: text("icon").default('fas fa-globe'),
  category: text("category").default('General'), // Category/tag for organizing portals
  status: statusEnum("status").default('active').notNull(),
  requiresCustomUrl: boolean("requires_custom_url").default(false).notNull(), // Flag for portals that need user-specific URLs
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userPortalAccess = pgTable("user_portal_access", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  portalId: varchar("portal_id").references(() => portals.id, { onDelete: 'cascade' }).notNull(),
  customUrl: text("custom_url"), // User-specific URL override for this portal
  maskUrl: boolean("mask_url").default(false).notNull(), // Whether to hide the actual URL from the user
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  sessionData: text("session_data").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});

// Activity logs table for tracking user actions
export const activityLogs = pgTable("activity_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  userName: text("user_name").notNull(), // Denormalized for faster queries
  action: text("action").notNull(), // 'login', 'logout', 'portal_access', etc.
  portalId: varchar("portal_id").references(() => portals.id, { onDelete: 'set null' }),
  portalName: text("portal_name"), // Denormalized for faster queries
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  metadata: text("metadata"), // JSON string for additional data
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Container tracking tables with all CSV columns
export const containers = pgTable("containers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shipmentId: text("shipment_id"),
  bolNumber: text("bol_number"),
  normalizedNumber: text("normalized_number"),
  customerName: text("customer_name"),
  refNumbers: text("ref_numbers"),
  tags: text("tags"),
  shippingLineName: text("shipping_line_name"),
  shippingLineScac: text("shipping_line_scac"),
  shippingLineShortName: text("shipping_line_short_name"),
  polPortName: text("pol_port_name"),
  polPortLocode: text("pol_port_locode"),
  polEtdAt: text("pol_etd_at"),
  polAtdAt: text("pol_atd_at"),
  polOriginalEtdAt: text("pol_original_etd_at"),
  polTimezone: text("pol_timezone"),
  podPortName: text("pod_port_name"),
  podPortLocode: text("pod_port_locode"),
  podEtaAt: text("pod_eta_at"),
  podAtaAt: text("pod_ata_at"),
  podOriginalEtaAt: text("pod_original_eta_at"),
  podTimezone: text("pod_timezone"),
  podVesselImo: text("pod_vessel_imo"),
  podVesselName: text("pod_vessel_name"),
  podVoyageNumber: text("pod_voyage_number"),
  destinationName: text("destination_name"),
  destinationLocode: text("destination_locode"),
  destinationEtaAt: text("destination_eta_at"),
  destinationAtaAt: text("destination_ata_at"),
  destinationOriginalEtaAt: text("destination_original_eta_at"),
  destinationTimezone: text("destination_timezone"),
  lineTrackingLastAttemptedAt: text("line_tracking_last_attempted_at"),
  lineTrackingLastSucceededAt: text("line_tracking_last_succeeded_at"),
  lineTrackingStoppedAt: text("line_tracking_stopped_at"),
  lineTrackingStoppedReason: text("line_tracking_stopped_reason"),
  containerCount: text("container_count"),
  containerIds: text("container_ids"),
  podTerminalId: text("pod_terminal_id"),
  portOfDischargeId: text("port_of_discharge_id"),
  portOfLadingId: text("port_of_lading_id"),
  destinationId: text("destination_id"),
  destinationTerminalId: text("destination_terminal_id"),
  createdAt: text("created_at_original"),
  updatedAt: text("updated_at_original"),
  
  // Legacy fields for backward compatibility
  containerNumber: text("container_number"),
  equipmentType: text("equipment_type"),
  shippingLine: text("shipping_line"),
  status: text("status"),
  pol: text("pol"),
  pod: text("pod"),
  podArrival: text("pod_arrival"),
  podHolds: text("pod_holds"),
  podFees: text("pod_fees"),
  podTerminal: text("pod_terminal"),
  shipmentTags: text("shipment_tags"),
  isActivelyTracked: boolean("is_actively_tracked").default(true).notNull(),
  
  // Container event fields
  pickupLfd: text("pickup_lfd"),
  pickupAppointmentAt: text("pickup_appointment_at"),
  availableForPickup: boolean("available_for_pickup"),
  holdsAtPodTerminal: text("holds_at_pod_terminal"),
  lastFreeDayOn: text("last_free_day_on"),
  emptyTerminatedAt: text("empty_terminated_at"),
  feesAtPodTerminal: text("fees_at_pod_terminal"),
  podDischargedAt: text("pod_discharged_at"),
  finalDestinationFullOutAt: text("final_destination_full_out_at"),
  podFullOutAt: text("pod_full_out_at"),
  availabilityKnown: boolean("availability_known"),
  currentLocationId: text("current_location_id"),
  currentLocationType: text("current_location_type"),
  transportEvents: text("transport_events"),
});

export const shipments = pgTable("shipments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shipmentNumber: text("shipment_number").notNull().unique(),
  containerId: varchar("container_id").references(() => containers.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  userPortalAccess: many(userPortalAccess),
  sessions: many(sessions),
  activityLogs: many(activityLogs),
}));

export const portalsRelations = relations(portals, ({ many }) => ({
  userPortalAccess: many(userPortalAccess),
  activityLogs: many(activityLogs),
}));

export const userPortalAccessRelations = relations(userPortalAccess, ({ one }) => ({
  user: one(users, { fields: [userPortalAccess.userId], references: [users.id] }),
  portal: one(portals, { fields: [userPortalAccess.portalId], references: [portals.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(users, { fields: [activityLogs.userId], references: [users.id] }),
  portal: one(portals, { fields: [activityLogs.portalId], references: [portals.id] }),
}));

export const containersRelations = relations(containers, ({ many }) => ({
  shipments: many(shipments),
}));

export const shipmentsRelations = relations(shipments, ({ one }) => ({
  container: one(containers, { fields: [shipments.containerId], references: [containers.id] }),
}));

// Webhook events table for storing Terminal49 webhook data
export const webhookEvents = pgTable("webhook_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventType: text("event_type").notNull(), // tracking_update, container_updated, etc.
  eventId: text("event_id"), // Terminal49 event ID for deduplication
  resourceType: text("resource_type"), // shipment, container, transport_event
  resourceId: text("resource_id"), // ID of the affected resource
  payload: text("payload").notNull(), // JSON string of the webhook payload
  processedAt: timestamp("processed_at"), // When the event was processed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const webhookEventsRelations = relations(webhookEvents, ({ }) => ({}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPortalSchema = createInsertSchema(portals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserPortalAccessSchema = createInsertSchema(userPortalAccess).omit({
  id: true,
  createdAt: true,
});

export const insertActivityLogSchema = createInsertSchema(activityLogs).omit({
  id: true,
  timestamp: true,
});

export const insertContainerSchema = createInsertSchema(containers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertShipmentSchema = createInsertSchema(shipments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWebhookEventSchema = createInsertSchema(webhookEvents).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPortal = z.infer<typeof insertPortalSchema>;
export type Portal = typeof portals.$inferSelect;
export type InsertUserPortalAccess = z.infer<typeof insertUserPortalAccessSchema>;
export type UserPortalAccess = typeof userPortalAccess.$inferSelect;
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertContainer = z.infer<typeof insertContainerSchema>;
export type Container = typeof containers.$inferSelect;
export type InsertShipment = z.infer<typeof insertShipmentSchema>;
export type Shipment = typeof shipments.$inferSelect;
export type InsertWebhookEvent = z.infer<typeof insertWebhookEventSchema>;
export type WebhookEvent = typeof webhookEvents.$inferSelect;

// Extended types for API responses
export type UserWithPortals = User & {
  portals: Portal[];
};

export type PortalWithUsers = Portal & {
  users: User[];
  userCount: number;
};

export type UserPortalWithDetails = UserPortalAccess & {
  portal: Portal;
  customUrl?: string | null;
};

export type ContainerWithShipments = Container & {
  shipments: Shipment[];
};
