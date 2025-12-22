import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { materials, blueprints, player } from "@shared/schema";
import { db } from "./db";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Workshop State
  app.get(api.workshop.getState.path, async (req, res) => {
    const materials = await storage.getMaterials();
    const blueprints = await storage.getBlueprints();
    const activeWeapon = await storage.getActiveWeapon();
    const recentWeapons = await storage.getRecentWeapons();
    const [p] = await db.select().from(player).limit(1);
    
    res.json({
      materials,
      blueprints,
      activeWeapon: activeWeapon || null,
      recentWeapons,
      player: p || { coins: 0 }
    });
  });

  // Create Weapon (Start Forging)
  app.post(api.weapons.create.path, async (req, res) => {
    try {
      const input = api.weapons.create.input.parse(req.body);
      
      const blueprint = await storage.getBlueprint(input.blueprintId);
      if (!blueprint) {
        return res.status(404).json({ message: "Blueprint not found" });
      }

      // Check materials
      const allMaterials = await storage.getMaterials();
      const requiredMat = allMaterials.find(m => m.id === blueprint.requiredMaterialId);
      
      if (!requiredMat || requiredMat.quantity < blueprint.requiredMaterialCount) {
        return res.status(400).json({ message: "Not enough materials" });
      }

      // Deduct materials
      await storage.updateMaterialQuantity(blueprint.requiredMaterialId, -blueprint.requiredMaterialCount);

      // Create weapon
      const weapon = await storage.createWeapon(input, blueprint);
      res.status(201).json(weapon);
      
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });

  // Update Weapon Progress (Mini-game results)
  app.patch(api.weapons.updateProgress.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.weapons.updateProgress.input.parse(req.body);
      
      const weapon = await storage.getWeapon(id);
      if (!weapon) {
        return res.status(404).json({ message: "Weapon not found" });
      }

      const updated = await storage.updateWeaponProgress(id, input);
      res.json(updated);
      
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
        });
      }
      throw err;
    }
  });
  
  app.delete(api.weapons.delete.path, async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteWeapon(id);
    res.status(204).send();
  });

  app.post("/api/weapons/:id/sell", async (req, res) => {
    const id = parseInt(req.params.id);
    await storage.sellWeapon(id);
    res.status(204).send();
  });

  app.post("/api/materials/:id/buy", async (req, res) => {
    const id = parseInt(req.params.id);
    const { quantity, cost } = req.body;
    await storage.buyMaterial(id, quantity, cost);
    res.status(204).send();
  });

  // Seed data if empty
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const mats = await storage.getMaterials();
  if (mats.length === 0) {
    console.log("Seeding database...");
    
    // Insert Materials
    await db.insert(materials).values([
      { name: "Iron Ingot", type: "metal", quantity: 20, rarity: "common" },
      { name: "Steel Ingot", type: "metal", quantity: 10, rarity: "rare" },
      { name: "Oak Wood", type: "wood", quantity: 15, rarity: "common" },
      { name: "Mithril", type: "metal", quantity: 2, rarity: "legendary" },
      { name: "Leather Strips", type: "other", quantity: 20, rarity: "common" },
    ]);
    
    // Get inserted material IDs for blueprints
    const newMats = await storage.getMaterials();
    const iron = newMats.find(m => m.name === "Iron Ingot")!;
    const steel = newMats.find(m => m.name === "Steel Ingot")!;
    const oak = newMats.find(m => m.name === "Oak Wood")!;

    // Seed Blueprints
    await db.insert(blueprints).values([
      { name: "Iron Sword", type: "sword", baseDifficulty: 10, requiredMaterialId: iron.id, requiredMaterialCount: 3 },
      { name: "Steel Axe", type: "axe", baseDifficulty: 25, requiredMaterialId: steel.id, requiredMaterialCount: 3 },
      { name: "Iron Dagger", type: "dagger", baseDifficulty: 5, requiredMaterialId: iron.id, requiredMaterialCount: 1 },
      { name: "Oak Shield", type: "shield", baseDifficulty: 15, requiredMaterialId: oak.id, requiredMaterialCount: 5 },
    ]);
  }

  // Seed Player independently
  const players = await db.select().from(player);
  if (players.length === 0) {
    await db.insert(player).values({ coins: 500 });
  }
}
