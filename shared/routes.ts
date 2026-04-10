import { z } from 'zod';
import { matrixAnalyses, insertMatrixAnalysisSchema, analyzeRequestSchema, matrixDataPointSchema } from './schema';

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

export const detailsRequestSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  quadrant: z.string(),
  impact: z.number(),
  feasibility: z.number(),
});

export const detailsResponseSchema = z.object({
  steps: z.array(z.object({
    step: z.number(),
    title: z.string(),
    description: z.string(),
  })),
});

export const api = {
  matrix: {
    analyze: {
      method: 'POST' as const,
      path: '/api/matrix/analyze',
      input: analyzeRequestSchema,
      responses: {
        201: z.custom<typeof matrixAnalyses.$inferSelect>(),
        500: errorSchemas.internal,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/matrix/history',
      responses: {
        200: z.array(z.custom<typeof matrixAnalyses.$inferSelect>()),
      },
    },
    details: {
      method: 'POST' as const,
      path: '/api/matrix/details',
      input: detailsRequestSchema,
      responses: {
        200: detailsResponseSchema,
        500: errorSchemas.internal,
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
