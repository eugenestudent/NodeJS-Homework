import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../../pizza-ordering-service/src/app';
import { PizzaProductionService } from '../src/pizza-production.service';

describe('Pizza Completed Route', () => {
  let app: FastifyInstance;

  beforeEach(() => {
    app = buildApp();
  });

  it('1. Should return 200 for a valid request body matching contract', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/pizzas/completed',
      payload: {
        pizzas: [
          { type: 'Margherita', amount: 5 },
          { type: 'Pepperoni', amount: 2 },
        ],
      },
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
  });

  it('2. Should return 400 validation error for missing field', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/pizzas/completed',
      payload: {
        pizzas: [
          { type: 'Margherita' },
        ],
      },
    });

    expect(response.statusCode).toBe(400);
  });

  it('3. Should return 400 validation error for negative amount', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/pizzas/completed',
      payload: {
        pizzas: [
          { type: 'Margherita', amount: -1 },
        ],
      },
    });

    expect(response.statusCode).toBe(400);
  });
});

describe('Pizza Ready Route', () => {
  let app: FastifyInstance;

  beforeEach(() => {
    app = buildApp();
  });

  it('4. Should return 200 when marking order as ready with a valid order ID', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/orders/order-123/ready',
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
  });
});

describe('Pizza Ingredient Availability Integration', () => {
  let app: FastifyInstance;
  let service: PizzaProductionService;

  beforeEach(async () => {
    app = buildApp();
    await app.listen({ port: 0 }); // Bind to an available random port
    const address = app.server.address();
    const port = typeof address === 'object' && address ? address.port : 3000;
    const baseUrl = `http://127.0.0.1:${port}`;
    service = new PizzaProductionService(baseUrl);
  });

  afterEach(async () => {
    await app.close();
  });

  it('5. Should return availability results when checking mock stock via the HTTP client', async () => {
    const result = await service.checkIngredientAvailability([
      { id: 'cheese', units: 500 },
      { id: 'dough', units: 150 },
    ]);

    expect(result.available).toBe(true);
    expect(result.details).toHaveLength(2);
    expect(result.details[0]).toEqual({
      id: 'cheese',
      available: true,
      currentStock: 2000,
    });
  });

  it('6. Should return false for available when any ingredient units exceeds 1000', async () => {
    const result = await service.checkIngredientAvailability([
      { id: 'cheese', units: 2000 },
      { id: 'dough', units: 150 },
    ]);

    expect(result.available).toBe(false);
    expect(result.details[0].available).toBe(false);
    expect(result.details[0].currentStock).toBe(500);
  });
});
