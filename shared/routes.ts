import { z } from 'zod';
import { insertDesignSchema, insertComponentSchema, designs, components } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  designs: {
    list: {
      method: 'GET' as const,
      path: '/api/designs' as const,
      responses: {
        200: z.array(z.custom<typeof designs.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/designs/:id' as const,
      responses: {
        200: z.custom<typeof designs.$inferSelect & { components: typeof components.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/designs' as const,
      input: insertDesignSchema,
      responses: {
        201: z.custom<typeof designs.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/designs/:id' as const,
      input: insertDesignSchema.partial(),
      responses: {
        200: z.custom<typeof designs.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/designs/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    saveComponents: {
      method: 'POST' as const,
      path: '/api/designs/:id/components' as const,
      input: z.object({
        components: z.array(insertComponentSchema),
      }),
      responses: {
        200: z.object({ success: z.boolean() }),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    }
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
