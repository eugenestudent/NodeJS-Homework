export type Ingredient = { id: string; units: number };
import { WarehouseStrategy } from '../configs/warehouse.strategy';
import { DayWarehouse } from '../configs/dayWarehouse';
import { NightWarehouse } from '../configs/nightWarehouse';
import { ShipmentRepository } from '../repositories/shipment.repository';

type Batch = { amount: number };

function calculateAmountOfFullBatches(batch: Batch, batchSize: number) {
    return Math.floor(batch.amount / batchSize);
}

function calculateSizeOfIncompleteBatch(batch: Batch, batchSize: number) {
    return batch.amount % batchSize;
}

export class ShipmentService {
    private repo = new ShipmentRepository();

    public async registerShipment(targetWarehouse: string, ingredients: Ingredient[]) {
        let strategy: WarehouseStrategy;

        if (targetWarehouse === 'DAY') {
            strategy = new DayWarehouse();
        } else if (targetWarehouse === 'NIGHT') {
            strategy = new NightWarehouse();
        } else {
            throw new Error("Unknown warehouse");
        }

        if (strategy.isWorkingHours() == false) {
            throw new Error("Warehouse is closed");
        }
        let totalUnits = 0;
        for (let i = 0; i < ingredients.length; i++) {
            totalUnits += ingredients[i].units;
        }
        if (totalUnits < strategy.getMinUnits()) {
            throw new Error("Not enough units");
        }

        if (totalUnits > strategy.getMaxUnits()) {
            let batches: Ingredient[][] = [];

            let fullAmount = calculateAmountOfFullBatches({ amount: totalUnits }, 1000);
            let restSize = calculateSizeOfIncompleteBatch({ amount: totalUnits }, 1000);

            let sizes = [];
            for (let i = 0; i < fullAmount; i++) {
                sizes.push(1000);
            }
            if (restSize > 0) {
                sizes.push(restSize);
            }

            let currentList: Ingredient[] = [];
            let spaceLeft = sizes[0];
            let sizeIdx = 0;

            for (let i = 0; i < ingredients.length; i++) {
                let ing = ingredients[i];
                let unitsToPut = ing.units;

                while (unitsToPut > 0) {
                    if (unitsToPut <= spaceLeft) {
                        currentList.push({ id: ing.id, units: unitsToPut });
                        spaceLeft -= unitsToPut;
                        unitsToPut = 0;
                    } else {
                        currentList.push({ id: ing.id, units: spaceLeft });
                        unitsToPut -= spaceLeft;
                        spaceLeft = 0;
                    }

                    if (spaceLeft === 0) {
                        batches.push(currentList);
                        currentList = [];
                        sizeIdx++;
                        if (sizeIdx < sizes.length) {
                            spaceLeft = sizes[sizeIdx];
                        }
                    }
                }
            }

            let savedBatches = [];
            for (let i = 0; i < batches.length; i++) {
                let saved = await this.repo.createShipment(targetWarehouse, batches[i]);
                savedBatches.push(saved);
            }
            return savedBatches;
        }

        let savedSingle = await this.repo.createShipment(targetWarehouse, ingredients);
        return [savedSingle];
    }
}
