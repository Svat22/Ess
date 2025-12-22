import { db } from "./db";
import {
  materials,
  blueprints,
  weapons,
  player,
  type Material,
  type Blueprint,
  type Weapon,
  type CreateWeaponRequest,
  type UpdateWeaponProgressRequest,
  type WorkshopStateResponse
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Workshop
  getMaterials(): Promise<Material[]>;
  getBlueprints(): Promise<Blueprint[]>;
  getBlueprint(id: number): Promise<Blueprint | undefined>;
  updateMaterialQuantity(id: number, delta: number): Promise<Material>;

  // Weapons
  createWeapon(weapon: CreateWeaponRequest, blueprint: Blueprint): Promise<Weapon>;
  getWeapon(id: number): Promise<Weapon | undefined>;
  updateWeaponProgress(id: number, update: UpdateWeaponProgressRequest): Promise<Weapon>;
  getRecentWeapons(): Promise<Weapon[]>;
  deleteWeapon(id: number): Promise<void>;
  getActiveWeapon(): Promise<Weapon | undefined>;
  sellWeapon(id: number): Promise<void>;
  buyMaterial(id: number, quantity: number, cost: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getMaterials(): Promise<Material[]> {
    return await db.select().from(materials).orderBy(materials.id);
  }

  async getBlueprints(): Promise<Blueprint[]> {
    return await db.select().from(blueprints).orderBy(blueprints.id);
  }

  async getBlueprint(id: number): Promise<Blueprint | undefined> {
    const [bp] = await db.select().from(blueprints).where(eq(blueprints.id, id));
    return bp;
  }

  async updateMaterialQuantity(id: number, delta: number): Promise<Material> {
    // This is a simple implementation. In a real app, use transactions or SQL atomic updates.
    const [material] = await db.select().from(materials).where(eq(materials.id, id));
    if (!material) throw new Error("Material not found");
    
    const newQuantity = Math.max(0, material.quantity + delta);
    const [updated] = await db.update(materials)
      .set({ quantity: newQuantity })
      .where(eq(materials.id, id))
      .returning();
    return updated;
  }

  async createWeapon(request: CreateWeaponRequest, blueprint: Blueprint): Promise<Weapon> {
    const [weapon] = await db.insert(weapons).values({
      name: request.name,
      type: blueprint.type,
      blueprintId: blueprint.id,
      status: 'heating',
      quality: 0,
      value: 0
    }).returning();
    return weapon;
  }

  async getWeapon(id: number): Promise<Weapon | undefined> {
    const [weapon] = await db.select().from(weapons).where(eq(weapons.id, id));
    return weapon;
  }

  async updateWeaponProgress(id: number, update: UpdateWeaponProgressRequest): Promise<Weapon> {
    const [current] = await db.select().from(weapons).where(eq(weapons.id, id));
    if (!current) throw new Error("Weapon not found");

    let newQuality = current.quality + update.qualityGain;
    // Clamp quality between 0 and 100
    newQuality = Math.max(0, Math.min(100, newQuality));

    const [blueprint] = await db.select().from(blueprints).where(eq(blueprints.id, current.blueprintId));
    const difficultyMultiplier = blueprint ? (blueprint.baseDifficulty / 10) : 1;

    const [updated] = await db.update(weapons)
      .set({
        status: update.stage,
        quality: newQuality,
        // Calculate value based on quality AND difficulty
        value: update.stage === 'finished' ? Math.floor((newQuality * 15 + 200) * difficultyMultiplier) : 0
      })
      .where(eq(weapons.id, id))
      .returning();
    return updated;
  }

  async getRecentWeapons(): Promise<Weapon[]> {
    return await db.select()
      .from(weapons)
      .where(eq(weapons.status, 'finished'))
      .orderBy(desc(weapons.createdAt))
      .limit(50); // Increased limit for inventory
  }
  
  async getActiveWeapon(): Promise<Weapon | undefined> {
    // Find a weapon that is NOT finished
    const active = await db.select()
      .from(weapons)
      .orderBy(desc(weapons.createdAt)) // Get latest
      .limit(1);
      
    if (active.length > 0 && active[0].status !== 'finished') {
      return active[0];
    }
    return undefined;
  }

  async deleteWeapon(id: number): Promise<void> {
    await db.delete(weapons).where(eq(weapons.id, id));
  }

  async sellWeapon(id: number): Promise<void> {
    const [weapon] = await db.select().from(weapons).where(eq(weapons.id, id));
    if (!weapon || weapon.status !== 'finished') throw new Error("Weapon not found or not finished");
    
    const [p] = await db.select().from(player);
    if (!p) throw new Error("Player not found");
    
    await db.transaction(async (tx) => {
      await tx.update(player).set({ coins: p.coins + weapon.value }).where(eq(player.id, p.id));
      await tx.delete(weapons).where(eq(weapons.id, id));
    });
  }

  async buyMaterial(id: number, quantity: number, cost: number): Promise<void> {
    const [p] = await db.select().from(player);
    if (!p) throw new Error("Player not found");
    if (p.coins < cost) throw new Error("Insufficient coins");
    
    const [material] = await db.select().from(materials).where(eq(materials.id, id));
    if (!material) throw new Error("Material not found");
    
    await db.transaction(async (tx) => {
      await tx.update(player).set({ coins: p.coins - cost }).where(eq(player.id, p.id));
      await tx.update(materials).set({ quantity: material.quantity + quantity }).where(eq(materials.id, id));
    });
  }
}

export const storage = new DatabaseStorage();
