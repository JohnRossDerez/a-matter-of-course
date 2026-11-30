import type { HIGH_DEMAND_TRIPS_PER_HOUR, LOW_DEMAND_TRIPS_PER_HOUR } from './config';

export type ShortcutDemand = typeof HIGH_DEMAND_TRIPS_PER_HOUR | typeof LOW_DEMAND_TRIPS_PER_HOUR;

export type ShortcutAllocation = Readonly<
  { kind: 'closed' } | { kind: 'open'; tripsPerHourOnShortcut: number }
>;

type FlowAndTime = Readonly<{ tripsPerHour: number; minutes: number }>;

export type ShortcutComparison = Readonly<{
  totalTripsPerHour: ShortcutDemand;
  eachOutsideRoute: FlowAndTime;
  eachCongestibleLink: FlowAndTime;
  eachFixedLink: FlowAndTime;
  shortcutRoute: FlowAndTime | null;
  meanMinutes: number;
}>;
