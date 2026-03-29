import { z } from 'zod';

export const ingridientsShipmentSchema = z.object({
  ingredientName: z.string().min(1, "Ingredient name cannot be empty"),
  quantity: z.number().int().positive("Quantity must be a positive integer"),
});
