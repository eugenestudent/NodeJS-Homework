import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ShipmentService } from '../src/services/shipment.service';

vi.mock('../src/repositories/shipment.repository', () => {
    return {
        ShipmentRepository: class {
            async createShipment(targetWarehouse: string, ingredients: any[]) {
                return { id: 1, targetWarehouse, ingredients };
            }
        }
    };
});

describe('ShipmentService Business Rules', () => {
    let service: ShipmentService;

    beforeEach(() => {
        service = new ShipmentService();
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2025, 1, 1, 12, 0, 0));
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('1. Rejects shipment if target warehouse is unknown', async () => {
        await expect(service.registerShipment('UNKNOWN_WH', [{ id: 'egg', units: 200 }]))
            .rejects.toThrow("Unknown warehouse");
    });

    it('2. Rejects shipment if submitted out of the working hours', async () => {
        vi.setSystemTime(new Date(2025, 1, 1, 19, 0, 0));

        await expect(service.registerShipment('DAY', [{ id: 'egg', units: 200 }]))
            .rejects.toThrow("Warehouse is closed");
    });

    it('3. Rejects shipment if ingredient shipment sum has less than minimum allowed units', async () => {
        // Min for dayWarehouse = 100
        await expect(service.registerShipment('DAY', [
            { id: 'egg', units: 50 },
            { id: 'milk', units: 20 }
        ])).rejects.toThrow("Not enough units");
    });

    it('4. Saves normally as a single shipment if ingredient shipment is less than max units for the Warehouse', async () => {
        const payload = [{ id: 'flour', units: 3000 }];
        const result = await service.registerShipment('DAY', payload);

        expect(result).toHaveLength(1);
        expect(result[0].ingredients).toEqual(payload);
    });

    it('5. Splits shipment into multiple sizes of 1000 units if ingredient shipment exceeds max bounds', async () => {
        //Max for dayWarehouse = 5000
        const payload = [
            { id: 'flour', units: 3500 },
            { id: 'sugar', units: 3000 }
        ];

        const result = await service.registerShipment('DAY', payload);

        // 6500/1000 = 6 full batches and 1 half batch.
        expect(result).toHaveLength(7);

        expect(result[0].ingredients).toEqual([{ id: 'flour', units: 1000 }]);
        expect(result[3].ingredients).toEqual([
            { id: 'flour', units: 500 },
            { id: 'sugar', units: 500 }
        ]);
        expect(result[6].ingredients).toEqual([{ id: 'sugar', units: 500 }]);
    });
});
