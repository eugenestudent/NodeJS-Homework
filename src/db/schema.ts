import { pgTable, serial, varchar, timestamp, jsonb } from 'drizzle-orm/pg-core';

export const shipments = pgTable('shipments', {
  id: serial('id').primaryKey(),
  targetWarehouse: varchar('target_warehouse', { length: 255 }).notNull(),
  ingredients: jsonb('ingredients').$type<{ id: string; units: number }[]>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
