import { expect, it } from 'vitest';
import { DEMAND_EVIDENCE, travelMinutes, willingTripsPerHour, ZERO_DEMAND_MINUTES } from './model';

it('preserves 1,000 trips per hour when road provision improves and trips are held fixed', () => {
  const { original, fixed } = DEMAND_EVIDENCE;
  expect(original).toEqual({ tripsPerHour: 1000, minutes: 20 });
  expect(fixed).toEqual({ tripsPerHour: 1000, minutes: 15 });
  expect(willingTripsPerHour(fixed.minutes)).toBe(1500);
});

it('finds where demand meets road cost and keeps part of the fixed-demand time saving', () => {
  const { original, fixed, responsive } = DEMAND_EVIDENCE;
  expect(responsive.tripsPerHour).toBeCloseTo(4000 / 3, 10);
  expect(responsive.minutes).toBeCloseTo(50 / 3, 10);
  expect(willingTripsPerHour(original.minutes)).toBe(original.tripsPerHour);
  expect(willingTripsPerHour(responsive.minutes)).toBeCloseTo(responsive.tripsPerHour, 10);
  expect(responsive.minutes).toBeGreaterThan(fixed.minutes);
  expect(responsive.minutes).toBeLessThan(original.minutes);
});

it('gives the chart the road costs and clips willingness to travel at zero trips', () => {
  expect(travelMinutes({ provision: 'original', tripsPerHour: 0 })).toBe(10);
  expect(travelMinutes({ provision: 'original', tripsPerHour: 2000 })).toBe(30);
  expect(travelMinutes({ provision: 'improved', tripsPerHour: 2000 })).toBe(20);
  expect(ZERO_DEMAND_MINUTES).toBe(30);
  expect(willingTripsPerHour(ZERO_DEMAND_MINUTES)).toBe(0);
  expect(willingTripsPerHour(35)).toBe(0);
});
