import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './packages/pizza-ordering-service/src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5433/nodejs_db',
  },
});
