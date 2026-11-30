export const ROAD_PROVISION_TRIPS_PER_HOUR = {
  original: 1000,
  improved: 2000,
} as const;

export const TRAVEL_COST = {
  freeFlowMinutes: 10,
  congestionMinutesAtProvision: 10,
} as const;

export const DEMAND_CURVE = {
  tripsPerHourAtZeroMinutes: 3000,
  tripsPerHourLostPerMinute: 100,
} as const;
