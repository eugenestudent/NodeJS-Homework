import { PgBoss } from 'pg-boss';
import { ShipmentRepository } from '../repositories/shipment.repository';
import { startStaleOrderJob } from './stale-order.job';

export let boss: PgBoss | null = null;

export async function startExpirationJob(): Promise<void> {
    const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5433/nodejs_db';
    boss = new PgBoss({ connectionString });

    boss.on('error', (err: Error) => {
        console.error('pg-boss error:', err);
    });

    await boss.start();

    const repo = new ShipmentRepository();

    await boss.createQueue('ExpirationJob');
    await boss.schedule('ExpirationJob', '0 0 * * *');

    await boss.work('ExpirationJob', async () => {
        const threshold = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        await repo.deleteExpiredShipments(threshold);
    });

    await startStaleOrderJob(boss);
}

export async function stopExpirationJob(): Promise<void> {
    if (boss) {
        await boss.stop();
        boss = null;
    }
}
