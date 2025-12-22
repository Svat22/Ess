import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

// Materials available to the player
export const materials = pgTable("materials", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'metal', 'wood', 'gem'
  quantity: integer("quantity").notNull().default(0),
  rarity: text("rarity").notNull().default('common'), // 'common', 'rare', 'legendary'
});

// Weapon Blueprints (recipes)
export const blueprints = pgTable("blueprints", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'sword', 'axe', 'hammer', 'dagger'
  baseDifficulty: integer("base_difficulty").notNull(),
  requiredMaterialId: integer("required_material_id").notNull(),
  requiredMaterialCount: integer("required_material_count").notNull(),
});

// Crafted Weapons
export const weapons = pgTable("weapons", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  quality: integer("quality").notNull().default(0), // 0-100 score
  status: text("status").notNull().default('in_progress'), // 'heating', 'hammering', 'quenching', 'finished'
  blueprintId: integer("blueprint_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  value: integer("value").notNull().default(0),
});

// Player Account (coins/currency)
export const player = pgTable("player", {
  id: serial("id").primaryKey(),
  coins: integer("coins").notNull().default(500),
});

// === SCHEMAS ===

export const insertMaterialSchema = createInsertSchema(materials).omit({ id: true });
export const insertBlueprintSchema = createInsertSchema(blueprints).omit({ id: true });
export const insertWeaponSchema = createInsertSchema(weapons).omit({ id: true, createdAt: true });

// === EXPLICIT TYPES ===

export type Material = typeof materials.$inferSelect;
export type Blueprint = typeof blueprints.$inferSelect;
export type Weapon = typeof weapons.$inferSelect;

export type CreateWeaponRequest = {
  blueprintId: number;
  name: string;
};

// Update quality based on mini-game performance
export type UpdateWeaponProgressRequest = {
  stage: 'heating' | 'hammering' | 'quenching' | 'finished';
  qualityGain: number; // How much quality to add (can be negative for mistakes)
};

export type WeaponResponse = Weapon;

export interface WorkshopStateResponse {
  materials: Material[];
  blueprints: Blueprint[];
  activeWeapon: Weapon | null;
  recentWeapons: Weapon[];
  player: { coins: number };
}
