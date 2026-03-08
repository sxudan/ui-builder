import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.designs.list.path, async (req, res) => {
    const designs = await storage.getDesigns();
    res.json(designs);
  });

  app.get(api.designs.get.path, async (req, res) => {
    const design = await storage.getDesign(Number(req.params.id));
    if (!design) {
      return res.status(404).json({ message: 'Design not found' });
    }
    res.json(design);
  });

  app.post(api.designs.create.path, async (req, res) => {
    try {
      const input = api.designs.create.input.parse(req.body);
      const design = await storage.createDesign(input);
      res.status(201).json(design);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.designs.update.path, async (req, res) => {
    try {
      const input = api.designs.update.input.parse(req.body);
      const design = await storage.updateDesign(Number(req.params.id), input);
      res.json(design);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.designs.delete.path, async (req, res) => {
    await storage.deleteDesign(Number(req.params.id));
    res.status(204).end();
  });

  app.post(api.designs.saveComponents.path, async (req, res) => {
    try {
      const input = api.designs.saveComponents.input.parse(req.body);
      await storage.saveComponents(Number(req.params.id), input.components);
      res.json({ success: true });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Seed data function to call during startup
  async function seedDatabase() {
    const existing = await storage.getDesigns();
    if (existing.length === 0) {
      const design1 = await storage.createDesign({ name: "Landing Page", description: "A simple landing page design", layout: {} });
      await storage.saveComponents(design1.id, [
        {
          id: "root-container",
          designId: design1.id,
          type: "Container",
          props: { backgroundColor: "#ffffff", padding: "20px" },
          position: { x: 0, y: 0 },
          size: { width: "100%", height: "100vh" },
          zIndex: 0,
          parentId: null
        },
        {
          id: "title-text",
          designId: design1.id,
          type: "Text",
          props: { text: "Welcome to the App", fontSize: "32px", color: "#333333", fontWeight: "bold" },
          position: { x: 20, y: 20 },
          size: { width: "auto", height: "auto" },
          zIndex: 1,
          parentId: "root-container"
        }
      ]);
    }
  }

  seedDatabase().catch(console.error);

  return httpServer;
}
