import { expect, it } from 'vitest';
import { LOWER_DEMAND_ROUTES, PREVIEW_ROUTES, TRANSFER_ROUTES } from './config';
import { minimumTimeSplit, routeSplit, travelMinutesOnA } from './model';

it('shows rising travel time on one road, then a tied individual choice and a faster group split', () => {
  expect([500, 1000, 2000].map(flow => travelMinutesOnA(PREVIEW_ROUTES.costs, flow))).toEqual([5, 10, 20]);
  expect(routeSplit(PREVIEW_ROUTES, 0)).toEqual({
    tripsPerHourOnA: 2000, tripsPerHourOnB: 0, minutesOnA: 20, minutesOnB: 20, meanMinutes: 20,
  });
  expect(minimumTimeSplit(PREVIEW_ROUTES)).toEqual({
    tripsPerHourOnA: 1000, tripsPerHourOnB: 1000, minutesOnA: 10, minutesOnB: 20, meanMinutes: 15,
  });
});

it('lowers average time in the transfer case even though the travelers who move spend longer', () => {
  expect(routeSplit(TRANSFER_ROUTES, 0)).toMatchObject({ minutesOnA: 15, minutesOnB: 24, meanMinutes: 15 });
  const moved = minimumTimeSplit(TRANSFER_ROUTES);
  expect(moved).toEqual({
    tripsPerHourOnA: 960, tripsPerHourOnB: 240, minutesOnA: 12, minutesOnB: 24, meanMinutes: 14.4,
  });
});

it('keeps all trips on A at the lower-demand minimum and raises the average for the same group move', () => {
  expect(minimumTimeSplit(LOWER_DEMAND_ROUTES)).toEqual({
    tripsPerHourOnA: 800, tripsPerHourOnB: 0, minutesOnA: 10, minutesOnB: 24, meanMinutes: 10,
  });
  const { tripsPerHourOnB } = minimumTimeSplit(TRANSFER_ROUTES);
  expect(routeSplit(LOWER_DEMAND_ROUTES, tripsPerHourOnB).meanMinutes).toBe(12.1);
});
