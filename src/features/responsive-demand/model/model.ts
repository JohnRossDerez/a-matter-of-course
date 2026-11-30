import { DEMAND_CURVE, ROAD_PROVISION_TRIPS_PER_HOUR, TRAVEL_COST } from './config';
import type { DemandPoint, RoadProvision } from './types';

export const ZERO_DEMAND_MINUTES = DEMAND_CURVE.tripsPerHourAtZeroMinutes / DEMAND_CURVE.tripsPerHourLostPerMinute;

function congestionMinutesPerTripPerHour(provision: RoadProvision): number {
  return TRAVEL_COST.congestionMinutesAtProvision / ROAD_PROVISION_TRIPS_PER_HOUR[provision];
}

export function travelMinutes({ provision, tripsPerHour }: { provision: RoadProvision; tripsPerHour: number }): number {
  return TRAVEL_COST.freeFlowMinutes
    + congestionMinutesPerTripPerHour(provision) * tripsPerHour;
}

export function willingTripsPerHour(minutes: number): number {
  const { tripsPerHourAtZeroMinutes, tripsPerHourLostPerMinute } = DEMAND_CURVE;
  return Math.max(0, tripsPerHourAtZeroMinutes - tripsPerHourLostPerMinute * minutes);
}

function responsiveEquilibrium(provision: RoadProvision): DemandPoint {
  // Substitute the road's travel time into the demand curve and solve for trips per hour.
  const tripsPerHour = willingTripsPerHour(TRAVEL_COST.freeFlowMinutes)
    / (1 + DEMAND_CURVE.tripsPerHourLostPerMinute * congestionMinutesPerTripPerHour(provision));
  return { tripsPerHour, minutes: travelMinutes({ provision, tripsPerHour }) };
}

const original = responsiveEquilibrium('original');

export const DEMAND_EVIDENCE = {
  original,
  fixed: {
    tripsPerHour: original.tripsPerHour,
    minutes: travelMinutes({ provision: 'improved', tripsPerHour: original.tripsPerHour }),
  },
  responsive: responsiveEquilibrium('improved'),
} as const;
