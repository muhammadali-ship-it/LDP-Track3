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

// Containers table
export const containers = pgTable("containers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shipmentId: varchar("shipment_id").notNull().references(() => shipments.id, { onDelete: 'cascade' }),
  containerNumber: varchar("container_number").notNull(),
  type: varchar("type"),
  size: varchar("size"),
  status: varchar("status"),
  lastFreeDay: timestamp("last_free_day"),
  pickupAppointment: timestamp("pickup_appointment"),
  returnDate: timestamp("return_date"),
  location: varchar("location"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_container_shipment").on(table.shipmentId),
  index("idx_container_number").on(table.containerNumber),
]);

export const insertContainerSchema = createInsertSchema(containers).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertContainer = z.infer<typeof insertContainerSchema>;
export type Container = typeof containers.$inferSelect;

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