import { PgBoss } from 'pg-boss';
import { OrderRepository } from '../repositories/order.repository';
import { boss } from './expiration.job';

export async function startStaleOrderJob(bossInstance: PgBoss): Promise<void> {
    const orderRepo = new OrderRepository();

    await bossInstance.createQueue('StaleOrderJob');

    await bossInstance.work('StaleOrderJob', async ([job]) => {
        const { orderId } = job.data as { orderId: string };
        const order = await orderRepo.getOrderById(orderId);
        if (order && order.status === 'pending') {
            await orderRepo.updateOrderStatus(orderId, 'stale');
        }
    });
}

export async function scheduleStaleOrderCheck(orderId: string): Promise<void> {
    if (boss) {
        const startAfter = new Date(Date.now() + 2 * 60 * 60 * 1000);
        await boss.send('StaleOrderJob', { orderId }, { startAfter });
    }
}
