import { WarehouseStrategy } from './warehouse.strategy';

export class DayWarehouse implements WarehouseStrategy {
    getMinUnits() {
        return 100;
    }
    getMaxUnits() {
        return 5000;
    }
    isWorkingHours() {
        let hour = new Date().getHours();
        if (hour >= 8 && hour < 18) {
            return true;
        }
        return false;
    }
}
