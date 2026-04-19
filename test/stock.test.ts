import { describe, it, expect, beforeEach } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app';

describe('Stock Shipment Route', () => {
  let app: FastifyInstance;

  beforeEach(() => {
    app = buildApp();
  });

  it('should return 200 for a valid request body', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/stock/shipment',
      payload: {
        ingredientName: 'Egg',
        quantity: 2,
      },
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
  });

  it('should return 400 for missing fields', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/stock/shipment',
      payload: {
        ingredientName: 'Tomato',
      },
    });

    expect(response.statusCode).toBe(400);
  });

  it('should return 400 for incorrect data types', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/stock/shipment',
      payload: {
        ingredientName: 'Cheese',
        quantity: -10,
      },
    });

    expect(response.statusCode).toBe(400);
  });
});
