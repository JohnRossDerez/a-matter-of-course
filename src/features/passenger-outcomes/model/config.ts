export const ROAD_COUNTS = [
  { mode: 'Cars', vehiclesPerHour: 600, meanOccupancy: 1.2 },
  { mode: 'Buses', vehiclesPerHour: 10, meanOccupancy: 40 },
] as const;

export const MOTORCYCLE_ENVELOPE_CENTIMETRES = {
  vehicleWidth: 70,
  betweenVehicles: 30,
  atEachEdge: 20,
} as const;

export const WAITING_GAPS = {
  regular: [5, 5],
  uneven: [1, 9],
} as const;

export const TRANSFER_GAPS = {
  uneven: [2, 8],
  regular: [6, 6],
} as const;

export const INITIAL_PASSENGER_SEED = 42;
export const TIMETABLE_LEAD_MINUTES = 0.2;
