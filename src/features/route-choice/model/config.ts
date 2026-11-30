import type { RouteCosts, RouteScenario } from './types';

export const PREVIEW_ROUTES = {
  totalTripsPerHour: 2000,
  costs: { tripsPerHourPerMinuteOnA: 100, minutesOnB: 20 },
} as const satisfies RouteScenario;

const transferCosts = { tripsPerHourPerMinuteOnA: 80, minutesOnB: 24 } as const satisfies RouteCosts;

export const TRANSFER_ROUTES = {
  totalTripsPerHour: 1200,
  costs: transferCosts,
} as const satisfies RouteScenario;

export const LOWER_DEMAND_ROUTES = {
  totalTripsPerHour: 800,
  costs: transferCosts,
} as const satisfies RouteScenario;
