import { db } from '../db/db';
import { orders } from '../db/schema';
import { eq } from 'drizzle-orm';

export class OrderRepository {
    async createOrder(id: string) {
        const [result] = await db.insert(orders)
            .values({ id, status: 'pending' })
            .returning();
        return result;
    }

    async getOrderById(id: string) {
        const result = await db.select()
            .from(orders)
            .where(eq(orders.id, id))
            .limit(1);
        return result[0] || null;
    }

    async updateOrderStatus(id: string, status: string) {
        const [result] = await db.update(orders)
            .set({ status })
            .where(eq(orders.id, id))
            .returning();
        return result;
    }
}
