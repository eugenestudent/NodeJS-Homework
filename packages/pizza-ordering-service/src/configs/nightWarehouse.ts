import { WarehouseStrategy } from './warehouse.strategy';

export class NightWarehouse implements WarehouseStrategy {
    getMinUnits() {
        return 500;
    }
    getMaxUnits() {
        return 10000;
    }
    isWorkingHours() {
        let hour = new Date().getHours();
        if (hour >= 22 || hour <= 6) {
            return true;
        }
        return false;
    }
}
