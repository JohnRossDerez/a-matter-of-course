import type { RouteCosts, RouteScenario, RouteSplit } from './types';

export function travelMinutesOnA(costs: RouteCosts, tripsPerHour: number): number {
  return tripsPerHour / costs.tripsPerHourPerMinuteOnA;
}

export function routeSplit(scenario: RouteScenario, tripsPerHourOnB: number): RouteSplit {
  const { costs, totalTripsPerHour } = scenario;
  if (!Number.isFinite(tripsPerHourOnB) || tripsPerHourOnB < 0 || tripsPerHourOnB > totalTripsPerHour) {
    throw new RangeError('Flow on Route B must be between zero and total demand.');
  }

  const tripsPerHourOnA = totalTripsPerHour - tripsPerHourOnB;
  const minutesOnA = travelMinutesOnA(costs, tripsPerHourOnA);
  const { minutesOnB } = costs;
  const meanMinutes = (tripsPerHourOnA * minutesOnA + tripsPerHourOnB * minutesOnB) / totalTripsPerHour;

  return { tripsPerHourOnA, tripsPerHourOnB, minutesOnA, minutesOnB, meanMinutes };
}

export function minimumTimeSplit(scenario: RouteScenario): RouteSplit {
  const { costs, totalTripsPerHour } = scenario;
  // At an interior minimum, an added trip's total delay on A equals the fixed time on B.
  const tripsPerHourOnA = Math.min(totalTripsPerHour, costs.minutesOnB * costs.tripsPerHourPerMinuteOnA / 2);
  return routeSplit(scenario, totalTripsPerHour - tripsPerHourOnA);
}
