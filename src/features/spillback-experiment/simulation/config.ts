export const ROAD_CELL = {
  lengthKm: 0.1,
  stepHours: 0.001,
  freeSpeedKmPerHour: 60,
  backwardWaveSpeedKmPerHour: 10,
  jamDensityVehiclesPerKm: 140,
  capacityVehiclesPerHour: 1200,
} as const;

export const CELL_STORAGE = ROAD_CELL.jamDensityVehiclesPerKm * ROAD_CELL.lengthKm;
export const STEP_CAPACITY = ROAD_CELL.capacityVehiclesPerHour * ROAD_CELL.stepHours;
export const SENDING_FRACTION = ROAD_CELL.freeSpeedKmPerHour * ROAD_CELL.stepHours / ROAD_CELL.lengthKm;
export const RECEIVING_FRACTION = ROAD_CELL.backwardWaveSpeedKmPerHour * ROAD_CELL.stepHours / ROAD_CELL.lengthKm;
export const STEP_SECONDS = ROAD_CELL.stepHours * 3600;
