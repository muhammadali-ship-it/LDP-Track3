import { 
  users, 
  tags, 
  userTagAccess, 
  shipments, 
  containers,
  type User, 
  type InsertUser,
  type Tag,
  type InsertTag,
  type UserTagAccess,
  type InsertUserTagAccess,
  type Shipment,
  type InsertShipment,
  type Container,
  type InsertContainer
} from "@shared/schema";
import { db } from "./db";
import { eq, inArray, sql, and } from "drizzle-orm";

// Storage interface definition
export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(insertUser: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  getAllUsers(): Promise<User[]>;
  
  // Tag operations
  getTag(id: string): Promise<Tag | undefined>;
  getTagByName(name: string): Promise<Tag | undefined>;
  createTag(insertTag: InsertTag): Promise<Tag>;
  updateTag(id: string, data: Partial<InsertTag>): Promise<Tag | undefined>;
  deleteTag(id: string): Promise<boolean>;
  getAllTags(): Promise<Tag[]>;
  
  // User tag access operations
  getUserTags(userId: string): Promise<Tag[]>;
  grantUserTagAccess(userId: string, tagId: string): Promise<UserTagAccess>;
  revokeUserTagAccess(userId: string, tagId: string): Promise<boolean>;
  updateUserTags(userId: string, tagIds: string[]): Promise<void>;
  
  // Shipment operations
  getShipment(id: string): Promise<Shipment | undefined>;
  getShipmentByMbl(mbl: string): Promise<Shipment | undefined>;
  createShipment(insertShipment: InsertShipment): Promise<Shipment>;
  updateShipment(id: string, data: Partial<InsertShipment>): Promise<Shipment | undefined>;
  deleteShipment(id: string): Promise<boolean>;
  getAllShipments(): Promise<Shipment[]>;
  getShipmentsByTags(tags: string[]): Promise<Shipment[]>;
  getShipmentsWithContainers(): Promise<(Shipment & { containers: Container[] })[]>;
  
  // Container operations
  getContainer(id: string): Promise<Container | undefined>;
  getContainersByShipment(shipmentId: string): Promise<Container[]>;
  createContainer(insertContainer: InsertContainer): Promise<Container>;
  updateContainer(id: string, data: Partial<InsertContainer>): Promise<Container | undefined>;
  deleteContainer(id: string): Promise<boolean>;
  createOrUpdateContainer(containerNumber: string, shipmentId: string, data: Partial<InsertContainer>): Promise<Container>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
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
  
  // Tag operations
  async getTag(id: string): Promise<Tag | undefined> {
    const [tag] = await db.select().from(tags).where(eq(tags.id, id));
    return tag || undefined;
  }
  
  async getTagByName(name: string): Promise<Tag | undefined> {
    const [tag] = await db.select().from(tags).where(eq(tags.name, name));
    return tag || undefined;
  }

  async createTag(insertTag: InsertTag): Promise<Tag> {
    const [tag] = await db
      .insert(tags)
      .values(insertTag)
      .returning();
    return tag;
  }

  async updateTag(id: string, data: Partial<InsertTag>): Promise<Tag | undefined> {
    const [tag] = await db
      .update(tags)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(tags.id, id))
      .returning();
    return tag || undefined;
  }

  async deleteTag(id: string): Promise<boolean> {
    const result = await db.delete(tags).where(eq(tags.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getAllTags(): Promise<Tag[]> {
    return await db.select().from(tags);
  }
  
  // User tag access operations
  async getUserTags(userId: string): Promise<Tag[]> {
    const userTags = await db
      .select({ tag: tags })
      .from(userTagAccess)
      .innerJoin(tags, eq(userTagAccess.tagId, tags.id))
      .where(eq(userTagAccess.userId, userId));
    return userTags.map(ut => ut.tag);
  }

  async grantUserTagAccess(userId: string, tagId: string): Promise<UserTagAccess> {
    const [access] = await db
      .insert(userTagAccess)
      .values({ userId, tagId })
      .returning();
    return access;
  }

  async revokeUserTagAccess(userId: string, tagId: string): Promise<boolean> {
    const result = await db
      .delete(userTagAccess)
      .where(and(
        eq(userTagAccess.userId, userId),
        eq(userTagAccess.tagId, tagId)
      ));
    return (result.rowCount || 0) > 0;
  }
  
  async updateUserTags(userId: string, tagIds: string[]): Promise<void> {
    // First, delete all existing access for this user
    await db.delete(userTagAccess).where(eq(userTagAccess.userId, userId));
    
    // Then, add new access for selected tags
    if (tagIds.length > 0) {
      await db.insert(userTagAccess).values(
        tagIds.map(tagId => ({
          userId,
          tagId
        }))
      );
    }
  }
  
  // Shipment operations
  async getShipment(id: string): Promise<Shipment | undefined> {
    const [shipment] = await db.select().from(shipments).where(eq(shipments.id, id));
    return shipment || undefined;
  }
  
  async getShipmentByMbl(mbl: string): Promise<Shipment | undefined> {
    const [shipment] = await db.select().from(shipments).where(eq(shipments.mbl, mbl));
    return shipment || undefined;
  }

  async createShipment(insertShipment: InsertShipment): Promise<Shipment> {
    const [shipment] = await db
      .insert(shipments)
      .values(insertShipment)
      .returning();
    return shipment;
  }

  async updateShipment(id: string, data: Partial<InsertShipment>): Promise<Shipment | undefined> {
    const [shipment] = await db
      .update(shipments)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(shipments.id, id))
      .returning();
    return shipment || undefined;
  }

  async deleteShipment(id: string): Promise<boolean> {
    const result = await db.delete(shipments).where(eq(shipments.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getAllShipments(): Promise<Shipment[]> {
    return await db.select().from(shipments);
  }
  
  async getShipmentsByTags(tags: string[]): Promise<Shipment[]> {
    if (tags.length === 0) return [];
    
    // Get shipments where any of their tags match any of the provided tags
    const allShipments = await db.select().from(shipments);
    return allShipments.filter(shipment => {
      if (!shipment.tags || shipment.tags.length === 0) return false;
      return shipment.tags.some(tag => tags.includes(tag));
    });
  }
  
  async getShipmentsWithContainers(): Promise<(Shipment & { containers: Container[] })[]> {
    const allShipments = await this.getAllShipments();
    const shipmentsWithContainers = await Promise.all(
      allShipments.map(async (shipment) => {
        const shipmentContainers = await this.getContainersByShipment(shipment.id);
        return {
          ...shipment,
          containers: shipmentContainers
        };
      })
    );
    return shipmentsWithContainers;
  }
  
  // Container operations
  async getContainer(id: string): Promise<Container | undefined> {
    const [container] = await db.select().from(containers).where(eq(containers.id, id));
    return container || undefined;
  }
  
  async getContainersByShipment(shipmentId: string): Promise<Container[]> {
    return await db.select().from(containers).where(eq(containers.shipmentId, shipmentId));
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
      .set({ ...data, updatedAt: new Date() })
      .where(eq(containers.id, id))
      .returning();
    return container || undefined;
  }

  async deleteContainer(id: string): Promise<boolean> {
    const result = await db.delete(containers).where(eq(containers.id, id));
    return (result.rowCount || 0) > 0;
  }
  
  async createOrUpdateContainer(containerNumber: string, shipmentId: string, data: Partial<InsertContainer>): Promise<Container> {
    // Check if container exists
    const existing = await db
      .select()
      .from(containers)
      .where(and(
        eq(containers.containerNumber, containerNumber),
        eq(containers.shipmentId, shipmentId)
      ));
    
    if (existing.length > 0) {
      // Update existing container
      const [updated] = await db
        .update(containers)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(containers.id, existing[0].id))
        .returning();
      return updated;
    } else {
      // Create new container
      return await this.createContainer({
        ...data,
        containerNumber,
        shipmentId
      });
    }
  }
}

export const storage = new DatabaseStorage();