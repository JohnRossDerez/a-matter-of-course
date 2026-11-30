export type RouteCosts = Readonly<{
  tripsPerHourPerMinuteOnA: number;
  minutesOnB: number;
}>;

export type RouteScenario = Readonly<{
  totalTripsPerHour: number;
  costs: RouteCosts;
}>;

export type RouteSplit = Readonly<{
  tripsPerHourOnA: number;
  tripsPerHourOnB: number;
  minutesOnA: number;
  minutesOnB: number;
  meanMinutes: number;
}>;
