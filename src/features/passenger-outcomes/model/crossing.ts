import { MOTORCYCLE_ENVELOPE_CENTIMETRES, ROAD_COUNTS } from './config';

export function countRoadCrossing() {
  const modes = ROAD_COUNTS.map(mode => ({
    ...mode,
    peoplePerHour: mode.vehiclesPerHour * mode.meanOccupancy,
  }));
  return {
    modes,
    vehiclesPerHour: modes.reduce((total, mode) => total + mode.vehiclesPerHour, 0),
    peoplePerHour: modes.reduce((total, mode) => total + mode.peoplePerHour, 0),
  };
}

const { vehicleWidth, betweenVehicles, atEachEdge } = MOTORCYCLE_ENVELOPE_CENTIMETRES;
export const TWO_MOTORCYCLE_ENVELOPE_CENTIMETRES = 2 * vehicleWidth + betweenVehicles + 2 * atEachEdge;
