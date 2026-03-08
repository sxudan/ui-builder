import { db } from "./db";
import {
  designs,
  components,
  type Design,
  type InsertDesign,
  type Component,
  type InsertComponent,
  type UpdateDesignRequest,
  type DesignWithComponentsResponse
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getDesigns(): Promise<Design[]>;
  getDesign(id: number): Promise<DesignWithComponentsResponse | undefined>;
  createDesign(design: InsertDesign): Promise<Design>;
  updateDesign(id: number, updates: UpdateDesignRequest): Promise<Design>;
  deleteDesign(id: number): Promise<void>;
  saveComponents(designId: number, componentsData: InsertComponent[]): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getDesigns(): Promise<Design[]> {
    return await db.select().from(designs);
  }

  async getDesign(id: number): Promise<DesignWithComponentsResponse | undefined> {
    const design = await db.select().from(designs).where(eq(designs.id, id));
    if (!design.length) return undefined;
    
    const designComponents = await db.select().from(components).where(eq(components.designId, id));
    
    return {
      ...design[0],
      components: designComponents
    };
  }

  async createDesign(design: InsertDesign): Promise<Design> {
    const [newDesign] = await db.insert(designs).values(design).returning();
    return newDesign;
  }

  async updateDesign(id: number, updates: UpdateDesignRequest): Promise<Design> {
    const [updated] = await db.update(designs).set(updates).where(eq(designs.id, id)).returning();
    return updated;
  }

  async deleteDesign(id: number): Promise<void> {
    await db.delete(components).where(eq(components.designId, id));
    await db.delete(designs).where(eq(designs.id, id));
  }

  async saveComponents(designId: number, componentsData: InsertComponent[]): Promise<void> {
    await db.delete(components).where(eq(components.designId, designId));
    if (componentsData.length > 0) {
      await db.insert(components).values(componentsData);
    }
  }
}

export const storage = new DatabaseStorage();
