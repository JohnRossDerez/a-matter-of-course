import { expect, it } from 'vitest';
import { INITIAL_PASSENGER_SEED, TRANSFER_GAPS, WAITING_GAPS } from './config';
import { countRoadCrossing, TWO_MOTORCYCLE_ENVELOPE_CENTIMETRES } from './crossing';
import { createBusSchedule, drawPassengerArrival, observePassengerArrival, observeTimetableArrival } from './model';

it('counts vehicles and people across the same road boundary', () => {
  const counts = countRoadCrossing();
  expect(counts.modes.map(mode => mode.peoplePerHour)).toEqual([720, 400]);
  expect(counts.vehiclesPerHour).toBe(610);
  expect(counts.peoplePerHour).toBe(1120);
  expect(TWO_MOTORCYCLE_ENVELOPE_CENTIMETRES).toBe(210);
});

it.each([
  [WAITING_GAPS.regular, 12, 2.5],
  [WAITING_GAPS.uneven, 12, 4.1],
  [[1, 7], 15, 3.125],
  [[3, 7], 12, 2.9],
  [TRANSFER_GAPS.uneven, 12, 3.4],
  [TRANSFER_GAPS.regular, 10, 3],
] as const)('computes the frequency and exact mean wait for %j', (gaps, busesPerHour, waitMinutes) => {
  const schedule = createBusSchedule(gaps);
  expect(schedule.busesPerHour).toBe(busesPerHour);
  expect(schedule.expectedWaitMinutes).toBeCloseTo(waitMinutes, 10);
});

it('boards at exact timestamps and wraps the periodic schedule in both directions', () => {
  const schedule = createBusSchedule(WAITING_GAPS.uneven);
  expect([0, 0.5, 1, 1.5, 10, 10.5, -0.5].map(time => observePassengerArrival(schedule, time).waitMinutes))
    .toEqual([0, 0.5, 0, 8.5, 0, 0.5, 0.5]);
  expect(observePassengerArrival(schedule, 1.5)).toEqual({ arrivalMinute: 1.5, nextBusMinute: 10, waitMinutes: 8.5 });
});

it('scales waits and frequency with clock time and preserves the mean when the gaps are reordered', () => {
  const original = createBusSchedule([1, 3, 6]);
  const scaled = createBusSchedule([2, 6, 12]);
  expect(scaled.expectedWaitMinutes).toBe(2 * original.expectedWaitMinutes);
  expect(scaled.busesPerHour).toBe(original.busesPerHour / 2);
  expect(createBusSchedule([6, 1, 3]).expectedWaitMinutes).toBeCloseTo(original.expectedWaitMinutes, 10);
});

it('repeats the same paired draw and uses the same fractional phase even with different cycle lengths', () => {
  const pair = [createBusSchedule(TRANSFER_GAPS.uneven), createBusSchedule(TRANSFER_GAPS.regular)] as const;
  const draw = drawPassengerArrival(pair, INITIAL_PASSENGER_SEED);
  expect(draw.nextSeed).toBe(1083814273);
  expect(drawPassengerArrival(pair, INITIAL_PASSENGER_SEED)).toEqual(draw);
  expect(draw.arrivals[0].arrivalMinute / pair[0].periodMinutes)
    .toBeCloseTo(draw.arrivals[1].arrivalMinute / pair[1].periodMinutes, 14);
  expect(drawPassengerArrival(pair, draw.nextSeed).nextSeed).toBe(378494188);
});

it('samples in clock time so roughly nine in ten arrivals land in the nine-minute gap', () => {
  const pair = [createBusSchedule(WAITING_GAPS.regular), createBusSchedule(WAITING_GAPS.uneven)] as const;
  const count = 10_000;
  let seed = INITIAL_PASSENGER_SEED;
  let inLongGap = 0;
  let totalUnevenWait = 0;
  for (let index = 0; index < count; index += 1) {
    const { nextSeed, arrivals: [, uneven] } = drawPassengerArrival(pair, seed);
    seed = nextSeed;
    if (uneven.arrivalMinute > 1) inLongGap += 1;
    totalUnevenWait += uneven.waitMinutes;
  }
  // These tolerances exceed four sampling standard errors at this sample size.
  expect(Math.abs(inLongGap / count - 0.9)).toBeLessThan(0.015);
  expect(Math.abs(totalUnevenWait / count - 4.1)).toBeLessThan(0.12);
});

it('waits 12 seconds with either held-out timetable when arriving for a chosen bus', () => {
  for (const gaps of Object.values(TRANSFER_GAPS)) {
    const schedule = createBusSchedule(gaps);
    const arrival = observeTimetableArrival(schedule);
    expect(arrival.nextBusMinute).toBe(schedule.periodMinutes);
    expect(arrival.waitMinutes * 60).toBeCloseTo(12, 10);
  }
});

it('rejects invalid headways, arrival times, and seed values at model entry points', () => {
  for (const gaps of [[], [0], [-1, 2], [NaN], [Infinity]]) {
    expect(() => createBusSchedule(gaps)).toThrow(RangeError);
  }
  const schedule = createBusSchedule(WAITING_GAPS.uneven);
  expect(() => observePassengerArrival(schedule, NaN)).toThrow(RangeError);
  expect(() => observeTimetableArrival(createBusSchedule([0.2, 5]))).toThrow(RangeError);
  for (const seed of [-1, 1.5, NaN, 2 ** 32]) {
    expect(() => drawPassengerArrival([schedule, schedule], seed)).toThrow(RangeError);
  }
});
