import { db } from '../db/db';
import { shipments } from '../db/schema';
import { eq, lt } from 'drizzle-orm';
import { Ingredient } from '../services/shipment.service';

export class ShipmentRepository {
    async createShipment(targetWarehouse: string, ingredients: Ingredient[]) {
        const [result] = await db.insert(shipments)
            .values({
                targetWarehouse,
                ingredients,
            })
            .returning();
        return result;
    }

    async getShipmentById(id: number) {
        const result = await db.select()
            .from(shipments)
            .where(eq(shipments.id, id))
            .limit(1);
        return result[0] || null;
    }

    async getAllShipments() {
        return await db.select().from(shipments);
    }

    async deleteShipment(id: number) {
        const [result] = await db.delete(shipments)
            .where(eq(shipments.id, id))
            .returning();
        return result;
    }

    async deleteExpiredShipments(olderThan: Date) {
        return await db.delete(shipments)
            .where(lt(shipments.createdAt, olderThan))
            .returning();
    }
}
