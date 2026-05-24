import { buildRestContract } from '@lokalise/api-contracts';
import { z } from 'zod';

export const pizzaOrderReadyContract = buildRestContract({
  method: 'post',
  pathResolver: (params: { orderId: string }) => `/orders/${params.orderId}/ready`,
  requestPathParamsSchema: z.object({
    orderId: z.string(),
  }),
  requestBodySchema: z.unknown(),
  successResponseBodySchema: z.object({
    success: z.boolean(),
  }),
});
