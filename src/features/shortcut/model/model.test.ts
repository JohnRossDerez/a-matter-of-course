import { expect, it } from 'vitest';
import { HIGH_DEMAND_TRIPS_PER_HOUR, LOW_DEMAND_TRIPS_PER_HOUR } from './config';
import { compareShortcut, shortcutEquilibrium } from './model';

it('preserves the original split when the shortcut first opens and exposes a faster individual option', () => {
  const closed = shortcutEquilibrium(HIGH_DEMAND_TRIPS_PER_HOUR, 'closed');
  const opened = compareShortcut(HIGH_DEMAND_TRIPS_PER_HOUR, { kind: 'open', tripsPerHourOnShortcut: 0 });

  expect(closed.shortcutRoute).toBeNull();
  expect(closed.eachOutsideRoute).toEqual({ tripsPerHour: 1000, minutes: 30 });
  expect(closed.meanMinutes).toBe(30);
  expect(opened.eachOutsideRoute).toEqual(closed.eachOutsideRoute);
  expect(opened.meanMinutes).toBe(30);
  expect(opened.shortcutRoute).toEqual({ tripsPerHour: 0, minutes: 20 });
});

it('counts the shortcut trips on both congestible links and weights the average by route flow', () => {
  const comparison = compareShortcut(HIGH_DEMAND_TRIPS_PER_HOUR, { kind: 'open', tripsPerHourOnShortcut: 1000 });

  expect(comparison).toEqual({
    totalTripsPerHour: 2000,
    eachOutsideRoute: { tripsPerHour: 500, minutes: 35 },
    eachCongestibleLink: { tripsPerHour: 1500, minutes: 15 },
    eachFixedLink: { tripsPerHour: 500, minutes: 20 },
    shortcutRoute: { tripsPerHour: 1000, minutes: 30 },
    meanMinutes: 32.5,
  });
});

it('makes the open equilibrium slower at high demand and faster at low demand', () => {
  const high = shortcutEquilibrium(HIGH_DEMAND_TRIPS_PER_HOUR, 'open');
  const low = shortcutEquilibrium(LOW_DEMAND_TRIPS_PER_HOUR, 'open');

  expect(high.shortcutRoute).toEqual({ tripsPerHour: 2000, minutes: 40 });
  expect(high.eachOutsideRoute).toEqual({ tripsPerHour: 0, minutes: 40 });
  expect(high.meanMinutes).toBe(40);
  expect(shortcutEquilibrium(LOW_DEMAND_TRIPS_PER_HOUR, 'closed').meanMinutes).toBe(22.5);
  expect(low.shortcutRoute).toEqual({ tripsPerHour: 500, minutes: 10 });
  expect(low.eachOutsideRoute).toEqual({ tripsPerHour: 0, minutes: 25 });
  expect(low.meanMinutes).toBe(10);
});

it.each([-1, 501, NaN, Infinity])('rejects shortcut flow %s at 500 trips per hour', tripsPerHourOnShortcut => {
  expect(() => compareShortcut(LOW_DEMAND_TRIPS_PER_HOUR, { kind: 'open', tripsPerHourOnShortcut }))
    .toThrow(RangeError);
});
