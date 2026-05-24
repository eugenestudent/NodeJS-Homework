import { buildRestContract } from '@lokalise/api-contracts';
import { z } from 'zod';

const responseSchema = z.object({
  available: z.boolean(),
  details: z.array(
    z.object({
      id: z.string(),
      available: z.boolean(),
      currentStock: z.number(),
    }),
  ),
});

const requestBodySchema = z.object({
  ingredients: z.array(
    z.object({
      id: z.string(),
      units: z.number().int().positive(),
    }),
  ),
});

const contract = buildRestContract({
  method: 'post',
  pathResolver: () => '/ingredients/availability',
  requestBodySchema,
  successResponseBodySchema: responseSchema,
});

(contract as any).responsesByStatusCode = {
  200: responseSchema,
};

export const pizzaIngredientAvailabilityContract = contract as typeof contract & {
  responsesByStatusCode: {
    200: typeof responseSchema;
  };
};
