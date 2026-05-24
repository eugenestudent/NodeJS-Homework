import { z } from 'zod';

export const ingridientsShipmentSchema = z.object({
  targetWarehouse: z.string(),
  ingredients: z.array(
    z.object({
      id: z.string(),
      units: z.number().int().positive()
    })
  )
});
