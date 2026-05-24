import { buildRestContract } from '@lokalise/api-contracts';
import { z } from 'zod';

export const pizzaCompletedContract = buildRestContract({
  method: 'post',
  pathResolver: () => '/pizzas/completed',
  requestBodySchema: z.object({
    pizzas: z.array(
      z.object({
        type: z.string(),
        amount: z.number().int().positive(),
      }),
    ),
  }),
  successResponseBodySchema: z.object({
    success: z.boolean(),
  }),
});
