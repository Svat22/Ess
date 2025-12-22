import { z } from 'zod';
import { insertWeaponSchema, weapons, materials, blueprints } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  badRequest: z.object({
    message: z.string(),
  }),
};

export const api = {
  workshop: {
    getState: {
      method: 'GET' as const,
      path: '/api/workshop',
      responses: {
        200: z.object({
          materials: z.array(z.custom<typeof materials.$inferSelect>()),
          blueprints: z.array(z.custom<typeof blueprints.$inferSelect>()),
          activeWeapon: z.custom<typeof weapons.$inferSelect>().nullable(),
          recentWeapons: z.array(z.custom<typeof weapons.$inferSelect>()),
          player: z.object({ coins: z.number() }),
        }),
      },
    },
  },
  weapons: {
    create: {
      method: 'POST' as const,
      path: '/api/weapons',
      input: z.object({
        blueprintId: z.number(),
        name: z.string(),
      }),
      responses: {
        201: z.custom<typeof weapons.$inferSelect>(),
        400: errorSchemas.badRequest, // Not enough materials
      },
    },
    updateProgress: {
      method: 'PATCH' as const,
      path: '/api/weapons/:id/progress',
      input: z.object({
        stage: z.enum(['heating', 'hammering', 'quenching', 'finished']),
        qualityGain: z.number(),
      }),
      responses: {
        200: z.custom<typeof weapons.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/weapons/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
