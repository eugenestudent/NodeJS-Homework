import { describe, it, expect, beforeEach } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app';

describe('Healthcheck Route', () => {
  let app: FastifyInstance;

  beforeEach(() => {
    app = buildApp();
  });

  it('should return 200 and OK string', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toBe('OK');
  });
});
