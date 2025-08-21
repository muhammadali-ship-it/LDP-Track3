import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const roleEnum = pgEnum('role', ['admin', 'user', 'manager']);
export const statusEnum = pgEnum('status', ['active', 'inactive', 'pending', 'disabled']);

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
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
  sessionData: text("session_data").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  userPortalAccess: many(userPortalAccess),
  sessions: many(sessions),
}));

export const portalsRelations = relations(portals, ({ many }) => ({
  userPortalAccess: many(userPortalAccess),
}));

export const userPortalAccessRelations = relations(userPortalAccess, ({ one }) => ({
  user: one(users, { fields: [userPortalAccess.userId], references: [users.id] }),
  portal: one(portals, { fields: [userPortalAccess.portalId], references: [portals.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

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

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPortal = z.infer<typeof insertPortalSchema>;
export type Portal = typeof portals.$inferSelect;
export type InsertUserPortalAccess = z.infer<typeof insertUserPortalAccessSchema>;
export type UserPortalAccess = typeof userPortalAccess.$inferSelect;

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
