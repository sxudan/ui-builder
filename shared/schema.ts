import { pgTable, text, serial, json, timestamp, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const designs = pgTable("designs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  layout: json("layout").$type<any>().default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const components = pgTable("components", {
  id: text("id").primaryKey(), // using text so frontend can generate UUIDs easily for dnd
  designId: integer("design_id").notNull(),
  type: text("type").notNull(),
  props: json("props").$type<Record<string, any>>().default({}),
  position: json("position").$type<{x: number, y: number}>().default({x: 0, y: 0}),
  size: json("size").$type<{width: string | number, height: string | number}>().default({width: 'auto', height: 'auto'}),
  zIndex: integer("z_index").default(0),
  parentId: text("parent_id"), // for tree structure
});

export const componentLibrary = pgTable("component_library", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  definition: json("definition").$type<Record<string, any>>().notNull(),
});

export const designsRelations = relations(designs, ({ many }) => ({
  components: many(components),
}));

export const componentsRelations = relations(components, ({ one, many }) => ({
  design: one(designs, {
    fields: [components.designId],
    references: [designs.id],
  }),
  parent: one(components, {
    fields: [components.parentId],
    references: [components.id],
    relationName: 'parent_child'
  }),
  children: many(components, {
    relationName: 'parent_child'
  })
}));

export const insertDesignSchema = createInsertSchema(designs).omit({ id: true, createdAt: true, updatedAt: true });
export const insertComponentSchema = createInsertSchema(components);
export const insertComponentLibrarySchema = createInsertSchema(componentLibrary).omit({ id: true });

export type Design = typeof designs.$inferSelect;
export type InsertDesign = z.infer<typeof insertDesignSchema>;
export type Component = typeof components.$inferSelect;
export type InsertComponent = z.infer<typeof insertComponentSchema>;
export type ComponentLibrary = typeof componentLibrary.$inferSelect;
export type InsertComponentLibrary = z.infer<typeof insertComponentLibrarySchema>;

// API Contract Types
export type CreateDesignRequest = InsertDesign;
export type UpdateDesignRequest = Partial<InsertDesign>;

export type SaveDesignComponentsRequest = {
  designId: number;
  components: InsertComponent[];
};

export type DesignResponse = Design;
export type ComponentResponse = Component;
export type DesignWithComponentsResponse = Design & { components: Component[] };
