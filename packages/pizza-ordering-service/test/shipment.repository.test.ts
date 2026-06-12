import { describe, it, expect } from 'vitest';
import { ShipmentRepository } from '../src/repositories/shipment.repository';
import { db } from '../src/db/db';
import { shipments } from '../src/db/schema';
import { eq } from 'drizzle-orm';

describe('ShipmentRepository Tests', () => {
    const repo = new ShipmentRepository();

    let testShipmentId: number;
    let originalShipmentsCount: number;

    it('1. getAllShipments - should successfully return an array of current db shipments', async () => {
        const allShipments = await repo.getAllShipments();
        expect(Array.isArray(allShipments)).toBe(true);

        originalShipmentsCount = allShipments.length;
    });

    it('2. createShipment - should insert a new row to db and return the created entity', async () => {
        const ingredients = [{ id: 'test_flour', units: 50 }, { id: 'test_water', units: 100 }];
        const result = await repo.createShipment('TEST_WH', ingredients);

        expect(result).toHaveProperty('id');
        expect(result.targetWarehouse).toBe('TEST_WH');
        expect(result.ingredients).toEqual(ingredients);
        expect(result).toHaveProperty('createdAt');

        testShipmentId = result.id;
    });

    it('3. getShipmentById - should return the exact shipment we just inserted', async () => {
        const result = await repo.getShipmentById(testShipmentId);

        expect(result).not.toBeNull();
        expect(result?.id).toBe(testShipmentId);
        expect(result?.targetWarehouse).toBe('TEST_WH');
    });

    it('4. getAllShipments - should show that the database shipment count has correctly increased', async () => {
        const allShipments = await repo.getAllShipments();

        expect(allShipments.length).toBe(originalShipmentsCount + 1);

        const foundOurNewShipment = allShipments.find(s => s.id === testShipmentId);
        expect(foundOurNewShipment).toBeDefined();
    });

    it('5. deleteShipment - should successfully securely remove the correct shipment', async () => {
        const deleted = await repo.deleteShipment(testShipmentId);

        expect(deleted).toHaveProperty('id', testShipmentId);

        const verify = await repo.getShipmentById(testShipmentId);
        expect(verify).toBeNull();
    });

    it('6. deleteExpiredShipments - should successfully remove only shipments older than 7 days', async () => {
        const ingredients = [{ id: 'test_flour', units: 50 }];
        const shipmentToKeep = await repo.createShipment('TEST_WH', ingredients);
        const shipmentToExpire = await repo.createShipment('TEST_WH', ingredients);

        const eightDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000);
        await db.update(shipments)
            .set({ createdAt: eightDaysAgo })
            .where(eq(shipments.id, shipmentToExpire.id));

        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const deleted = await repo.deleteExpiredShipments(sevenDaysAgo);

        const deletedIds = deleted.map(s => s.id);
        expect(deletedIds).toContain(shipmentToExpire.id);
        expect(deletedIds).not.toContain(shipmentToKeep.id);

        await repo.deleteShipment(shipmentToKeep.id);
    });
});
