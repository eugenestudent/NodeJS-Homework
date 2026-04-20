import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app';

vi.mock('../src/repositories/shipment.repository', () => {
  return {
    ShipmentRepository: class {
      async createShipment(targetWarehouse: string, ingredients: any[]) {
        return { id: 1, targetWarehouse, ingredients };
      }
    }
  };
});

describe('Stock Shipment Route', () => {
  let app: FastifyInstance;

  let originalGetHours: any;

  beforeEach(() => {
    app = buildApp();

    originalGetHours = Date.prototype.getHours;
    Date.prototype.getHours = () => 12;
  });

  afterEach(() => {
    Date.prototype.getHours = originalGetHours;
  });

  it('should return 200 for a valid request body', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/stock/shipment',
      payload: {
        targetWarehouse: 'DAY',
        ingredients: [
          { id: 'Egg', units: 200 }
        ]
      },
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
  });

  it('should return 400 for missing ingredients array (missing fields)', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/stock/shipment',
      payload: {
        targetWarehouse: 'DAY',
      },
    });

    expect(response.statusCode).toBe(400);
  });

  it('should return 400 for incorrect data types', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/stock/shipment',
      payload: {
        targetWarehouse: 'DAY',
        ingredients: [
          { id: 'Cheese', units: -10 }
        ]
      },
    });

    expect(response.statusCode).toBe(400);
  });
});
