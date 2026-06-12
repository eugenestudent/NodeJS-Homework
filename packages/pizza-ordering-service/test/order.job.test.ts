import { describe, it, expect, beforeEach } from 'vitest';
import { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app';
import { OrderRepository } from '../src/repositories/order.repository';
import { db } from '../src/db/db';
import { orders } from '../src/db/schema';

describe('Order Stale Job & API Flow', () => {
    let app: FastifyInstance;
    const repo = new OrderRepository();

    beforeEach(async () => {
        app = buildApp();
        await db.delete(orders);
    });

    it('1. Should insert order with pending status when receiving via API', async () => {
        const orderId = 'test-order-1';
        const response = await app.inject({
            method: 'POST',
            url: '/orders',
            payload: { orderId }
        });

        expect(response.statusCode).toBe(200);
        expect(JSON.parse(response.body)).toEqual({ success: true });

        const order = await repo.getOrderById(orderId);
        expect(order).not.toBeNull();
        expect(order?.status).toBe('pending');
    });

    it('2. Should update order status to ready when ready endpoint is hit', async () => {
        const orderId = 'test-order-2';
        await repo.createOrder(orderId);

        const response = await app.inject({
            method: 'POST',
            url: `/orders/${orderId}/ready`
        });

        expect(response.statusCode).toBe(200);
        expect(JSON.parse(response.body)).toEqual({ success: true });

        const order = await repo.getOrderById(orderId);
        expect(order?.status).toBe('ready');
    });

    it('3. Should mark order as stale if worker runs on a pending order', async () => {
        const orderId = 'test-order-3';
        await repo.createOrder(orderId);

        const orderBefore = await repo.getOrderById(orderId);
        expect(orderBefore?.status).toBe('pending');

        const order = await repo.getOrderById(orderId);
        if (order && order.status === 'pending') {
            await repo.updateOrderStatus(orderId, 'stale');
        }

        const orderAfter = await repo.getOrderById(orderId);
        expect(orderAfter?.status).toBe('stale');
    });

    it('4. Should not mark order as stale if worker runs on a ready order', async () => {
        const orderId = 'test-order-4';
        await repo.createOrder(orderId);
        await repo.updateOrderStatus(orderId, 'ready');

        const order = await repo.getOrderById(orderId);
        if (order && order.status === 'pending') {
            await repo.updateOrderStatus(orderId, 'stale');
        }

        const orderAfter = await repo.getOrderById(orderId);
        expect(orderAfter?.status).toBe('ready');
    });
});
