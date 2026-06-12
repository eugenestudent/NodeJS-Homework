import { pgTable, serial, varchar, timestamp, jsonb } from 'drizzle-orm/pg-core';

export const shipments = pgTable('shipments', {
  id: serial('id').primaryKey(),
  targetWarehouse: varchar('target_warehouse', { length: 255 }).notNull(),
  ingredients: jsonb('ingredients').$type<{ id: string; units: number }[]>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: varchar('id', { length: 255 }).primaryKey(),
  status: varchar('status', { length: 255 }).notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
