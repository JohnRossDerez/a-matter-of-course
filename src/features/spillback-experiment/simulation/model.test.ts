import { expect, it } from 'vitest';
import { createRoadSnapshot, stepRoad } from './model';

it('limits each transfer by the receiving space at the start of the step', () => {
  const before = createRoadSnapshot([2, 14]);
  const after = stepRoad(before, { attemptedArrivals: 1, exit: 'open' });

  expect(after.flow.betweenCells).toEqual([0]);
  expect(after.flow.departed).toBeCloseTo(1.2);
  expect(after.snapshot.occupancy).toEqual([3, 12.8]);
  expect(before.occupancy).toEqual([2, 14]);
});

it('matches the Phase 1 five-cell reference and conserves demand each step', () => {
  let snapshot = createRoadSnapshot([2, 2, 8, 8, 8]);

  for (let tick = 0; tick < 200; tick++) {
    const step = stepRoad(snapshot, { attemptedArrivals: 2, exit: tick < 50 ? 'closed' : 'open' });
    snapshot = step.snapshot;
    const accounted = snapshot.occupancy.reduce((total, count) => total + count, 0)
      + snapshot.waitingOutside + snapshot.departures;

    expect(snapshot.occupancy.every(count => count >= 0 && count <= 14)).toBe(true);
    expect(snapshot.waitingOutside).toBeGreaterThanOrEqual(0);
    expect(accounted).toBeCloseTo(28 + 2 * (tick + 1), 8);
  }

  expect(snapshot.waitingOutside).toBeCloseTo(237.9917058059, 8);
  expect(snapshot.departures).toBeCloseTo(180, 8);
});

it('resumes departures before the outside queue stops growing', () => {
  let snapshot = createRoadSnapshot(Array<number>(5).fill(5 / 3));
  for (let tick = 0; tick < 48; tick++) {
    snapshot = stepRoad(snapshot, { attemptedArrivals: 1, exit: 'closed' }).snapshot;
  }
  const reopened = stepRoad(snapshot, { attemptedArrivals: 1, exit: 'open' });

  expect(snapshot.departures).toBe(0);
  expect(reopened.flow.departed).toBeCloseTo(1.2);
  expect(reopened.snapshot.waitingOutside).toBeGreaterThan(snapshot.waitingOutside);
});
