import type { ROAD_PROVISION_TRIPS_PER_HOUR } from './config';

export type RoadProvision = keyof typeof ROAD_PROVISION_TRIPS_PER_HOUR;

export type DemandPoint = Readonly<{
  tripsPerHour: number;
  minutes: number;
}>;
