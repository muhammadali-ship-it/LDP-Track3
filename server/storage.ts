import { users, portals, userPortalAccess, activityLogs, containers, webhookEvents, type User, type InsertUser, type Portal, type InsertPortal, type UserWithPortals, type PortalWithUsers, type ActivityLog, type InsertActivityLog, type Container, type InsertContainer, type WebhookEvent, type InsertWebhookEvent } from "@shared/schema";
import { db } from "./db";
import { eq, count, desc } from "drizzle-orm";

// Storage interface definition
export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(insertUser: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  getAllUsers(): Promise<User[]>;
  getUserWithPortals(userId: string): Promise<UserWithPortals | undefined>;
  
  // Portal operations
  getPortal(id: string): Promise<Portal | undefined>;
  createPortal(insertPortal: InsertPortal): Promise<Portal>;
  updatePortal(id: string, data: Partial<InsertPortal>): Promise<Portal | undefined>;
  deletePortal(id: string): Promise<boolean>;
  getAllPortals(): Promise<Portal[]>;
  getAllPortalsWithUsers(): Promise<PortalWithUsers[]>;
  
  // Access control
  grantUserPortalAccess(userId: string, portalId: string): Promise<any>;
  revokeUserPortalAccess(userId: string, portalId: string): Promise<boolean>;
  getUserPortalIds(userId: string): Promise<string[]>;
  updateUserPortals(userId: string, portalIds: string[]): Promise<void>;
  getUserPortalAccess(userId: string): Promise<any[]>;
  updateUserPortalAccess(userId: string, portalAccess: Array<{portalId: string, customUrl?: string | null, maskUrl?: boolean}>): Promise<void>;
  updatePortalMaskStatus(userId: string, portalId: string, maskUrl: boolean): Promise<void>;
  
  // System stats
  getSystemStats(): Promise<{
    totalUsers: number;
    activePortals: number;
    todayLogins: number;
    adminUsers: number;
  }>;
  
  // Activity logging
  logActivity(activity: InsertActivityLog): Promise<ActivityLog>;
  getActivityLogs(limit?: number): Promise<ActivityLog[]>;
  getUserActivityLogs(userId: string, limit?: number): Promise<ActivityLog[]>;
  getPortalActivityLogs(portalId: string, limit?: number): Promise<ActivityLog[]>;
  
  // Container operations
  getContainers(limit?: number): Promise<Container[]>;
  getContainer(id: string): Promise<Container | undefined>;
  getContainerByNumber(containerNumber: string): Promise<Container | undefined>;
  createContainer(insertContainer: InsertContainer): Promise<Container>;
  updateContainer(id: string, data: Partial<InsertContainer>): Promise<Container | undefined>;
  upsertContainer(containerNumber: string, data: InsertContainer): Promise<Container>;
  
  // Webhook event operations
  createWebhookEvent(event: InsertWebhookEvent): Promise<WebhookEvent>;
  getWebhookEvent(id: string): Promise<WebhookEvent | undefined>;
  getWebhookEventByEventId(eventId: string): Promise<WebhookEvent | undefined>;
  getUnprocessedWebhookEvents(limit?: number): Promise<WebhookEvent[]>;
  markWebhookEventProcessed(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.googleId, googleId));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getUserWithPortals(userId: string): Promise<UserWithPortals | undefined> {
    const user = await this.getUser(userId);
    if (!user) return undefined;

    const userPortals = await db
      .select({ 
        portal: portals,
        customUrl: userPortalAccess.customUrl 
      })
      .from(userPortalAccess)
      .innerJoin(portals, eq(userPortalAccess.portalId, portals.id))
      .where(eq(userPortalAccess.userId, userId));

    // Map portals with custom URLs if available
    const portalsWithCustomUrls = userPortals.map(up => ({
      ...up.portal,
      url: up.customUrl || up.portal.url // Use custom URL if available, otherwise default
    }));

    return {
      ...user,
      portals: portalsWithCustomUrls
    };
  }

  async getPortal(id: string): Promise<Portal | undefined> {
    const [portal] = await db.select().from(portals).where(eq(portals.id, id));
    return portal || undefined;
  }

  async createPortal(insertPortal: InsertPortal): Promise<Portal> {
    const [portal] = await db
      .insert(portals)
      .values(insertPortal)
      .returning();
    return portal;
  }

  async updatePortal(id: string, data: Partial<InsertPortal>): Promise<Portal | undefined> {
    const [portal] = await db
      .update(portals)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(portals.id, id))
      .returning();
    return portal || undefined;
  }

  async deletePortal(id: string): Promise<boolean> {
    const result = await db.delete(portals).where(eq(portals.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getAllPortals(): Promise<Portal[]> {
    return await db.select().from(portals);
  }

  async getAllPortalsWithUsers(): Promise<PortalWithUsers[]> {
    const allPortals = await this.getAllPortals();
    
    const portalsWithUsers = await Promise.all(
      allPortals.map(async (portal) => {
        const userCount = await db
          .select({ count: count() })
          .from(userPortalAccess)
          .where(eq(userPortalAccess.portalId, portal.id));

        const portalUsers = await db
          .select({ user: users })
          .from(userPortalAccess)
          .innerJoin(users, eq(userPortalAccess.userId, users.id))
          .where(eq(userPortalAccess.portalId, portal.id));

        return {
          ...portal,
          users: portalUsers.map(pu => pu.user),
          userCount: userCount[0]?.count || 0
        };
      })
    );

    return portalsWithUsers;
  }

  async grantUserPortalAccess(userId: string, portalId: string): Promise<any> {
    const [access] = await db
      .insert(userPortalAccess)
      .values({ userId, portalId })
      .returning();
    return access;
  }

  async revokeUserPortalAccess(userId: string, portalId: string): Promise<boolean> {
    const { and } = await import('drizzle-orm');
    const result = await db
      .delete(userPortalAccess)
      .where(and(
        eq(userPortalAccess.userId, userId),
        eq(userPortalAccess.portalId, portalId)
      ));
    return (result.rowCount || 0) > 0;
  }
  
  async getUserPortalIds(userId: string): Promise<string[]> {
    const userPortals = await db
      .select({ portalId: userPortalAccess.portalId })
      .from(userPortalAccess)
      .where(eq(userPortalAccess.userId, userId));
    return userPortals.map(up => up.portalId);
  }
  
  async updateUserPortals(userId: string, portalIds: string[]): Promise<void> {
    // First, delete all existing access for this user
    await db.delete(userPortalAccess).where(eq(userPortalAccess.userId, userId));
    
    // Then, add new access for selected portals
    if (portalIds.length > 0) {
      await db.insert(userPortalAccess).values(
        portalIds.map(portalId => ({
          userId,
          portalId
        }))
      );
    }
  }
  
  async getUserPortalAccess(userId: string): Promise<any[]> {
    const access = await db
      .select({
        id: userPortalAccess.id,
        portalId: userPortalAccess.portalId,
        customUrl: userPortalAccess.customUrl,
        maskUrl: userPortalAccess.maskUrl,
        portal: portals
      })
      .from(userPortalAccess)
      .innerJoin(portals, eq(userPortalAccess.portalId, portals.id))
      .where(eq(userPortalAccess.userId, userId));
    return access;
  }
  
  async updateUserPortalAccess(userId: string, portalAccess: Array<{portalId: string, customUrl?: string | null, maskUrl?: boolean}>): Promise<void> {
    // First, delete all existing access for this user
    await db.delete(userPortalAccess).where(eq(userPortalAccess.userId, userId));
    
    // Then, add new access with custom URLs and mask settings
    if (portalAccess.length > 0) {
      await db.insert(userPortalAccess).values(
        portalAccess.map(access => ({
          userId,
          portalId: access.portalId,
          customUrl: access.customUrl || null,
          maskUrl: access.maskUrl || false
        }))
      );
    }
  }

  async updatePortalMaskStatus(userId: string, portalId: string, maskUrl: boolean): Promise<void> {
    const { and } = await import('drizzle-orm');
    await db
      .update(userPortalAccess)
      .set({ 
        maskUrl: maskUrl,
        updatedAt: new Date()
      })
      .where(
        and(
          eq(userPortalAccess.userId, userId),
          eq(userPortalAccess.portalId, portalId)
        )
      );
  }

  async getSystemStats(): Promise<{
    totalUsers: number;
    activePortals: number;
    todayLogins: number;
    adminUsers: number;
  }> {
    const [totalUsersResult] = await db.select({ count: count() }).from(users);
    const [activePortalsResult] = await db.select({ count: count() }).from(portals).where(eq(portals.status, 'active'));
    const [adminUsersResult] = await db.select({ count: count() }).from(users).where(eq(users.role, 'admin'));

    return {
      totalUsers: totalUsersResult?.count || 0,
      activePortals: activePortalsResult?.count || 0,
      todayLogins: 0, // Would need session tracking for this
      adminUsers: adminUsersResult?.count || 0
    };
  }

  async logActivity(activity: InsertActivityLog): Promise<ActivityLog> {
    const [log] = await db
      .insert(activityLogs)
      .values(activity)
      .returning();
    return log;
  }

  async getActivityLogs(limit: number = 100): Promise<ActivityLog[]> {
    return await db
      .select()
      .from(activityLogs)
      .orderBy(desc(activityLogs.timestamp))
      .limit(limit);
  }

  async getUserActivityLogs(userId: string, limit: number = 100): Promise<ActivityLog[]> {
    return await db
      .select()
      .from(activityLogs)
      .where(eq(activityLogs.userId, userId))
      .orderBy(desc(activityLogs.timestamp))
      .limit(limit);
  }

  async getPortalActivityLogs(portalId: string, limit: number = 100): Promise<ActivityLog[]> {
    return await db
      .select()
      .from(activityLogs)
      .where(eq(activityLogs.portalId, portalId))
      .orderBy(desc(activityLogs.timestamp))
      .limit(limit);
  }
  
  // Container operations
  async getContainers(limit: number = 100): Promise<Container[]> {
    return await db
      .select()
      .from(containers)
      .limit(limit);
  }
  
  async getContainer(id: string): Promise<Container | undefined> {
    const [container] = await db.select().from(containers).where(eq(containers.id, id));
    return container || undefined;
  }
  
  async getContainerByNumber(containerNumber: string): Promise<Container | undefined> {
    const [container] = await db.select().from(containers).where(eq(containers.containerNumber, containerNumber));
    return container || undefined;
  }
  
  async createContainer(insertContainer: InsertContainer): Promise<Container> {
    const [container] = await db
      .insert(containers)
      .values(insertContainer)
      .returning();
    return container;
  }
  
  async updateContainer(id: string, data: Partial<InsertContainer>): Promise<Container | undefined> {
    const [container] = await db
      .update(containers)
      .set(data)
      .where(eq(containers.id, id))
      .returning();
    return container || undefined;
  }
  
  async upsertContainer(containerNumber: string, data: InsertContainer): Promise<Container> {
    const existing = await this.getContainerByNumber(containerNumber);
    if (existing) {
      const updated = await this.updateContainer(existing.id, data);
      return updated!;
    } else {
      return await this.createContainer(data);
    }
  }
  
  // Webhook event operations
  async createWebhookEvent(event: InsertWebhookEvent): Promise<WebhookEvent> {
    const [webhookEvent] = await db
      .insert(webhookEvents)
      .values(event)
      .returning();
    return webhookEvent;
  }
  
  async getWebhookEvent(id: string): Promise<WebhookEvent | undefined> {
    const [event] = await db.select().from(webhookEvents).where(eq(webhookEvents.id, id));
    return event || undefined;
  }
  
  async getWebhookEventByEventId(eventId: string): Promise<WebhookEvent | undefined> {
    const [event] = await db.select().from(webhookEvents).where(eq(webhookEvents.eventId, eventId));
    return event || undefined;
  }
  
  async getUnprocessedWebhookEvents(limit: number = 100): Promise<WebhookEvent[]> {
    const { isNull } = await import('drizzle-orm');
    return await db
      .select()
      .from(webhookEvents)
      .where(isNull(webhookEvents.processedAt))
      .limit(limit);
  }
  
  async markWebhookEventProcessed(id: string): Promise<void> {
    await db
      .update(webhookEvents)
      .set({ processedAt: new Date() })
      .where(eq(webhookEvents.id, id));
  }
}

export const storage = new DatabaseStorage();