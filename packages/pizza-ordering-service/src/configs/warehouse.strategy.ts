export interface WarehouseStrategy {
    getMinUnits(): number;
    getMaxUnits(): number;
    isWorkingHours(): boolean;
}
