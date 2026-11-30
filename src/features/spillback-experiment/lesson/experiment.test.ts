import { expect, it } from 'vitest';
import { advanceExperiment, nextObservation, openRoad, startExperiment, toggleCheckpoint } from './experiment';
import { BUS_JUNCTION } from './transfer';

it('shows the queue at the far exit before it restricts the green light', () => {
  const open = openRoad();
  const closed = nextObservation(open);
  const exitQueue = nextObservation(closed);
  const slowing = nextObservation(exitQueue);
  const spillback = nextObservation(slowing);
  const signalBoundary = open.approachCells - 1;

  expect(closed.step.flow.departed).toBe(0);
  expect(closed.step.flow.betweenCells[signalBoundary]).toBe(open.step.flow.betweenCells[signalBoundary]);
  expect(exitQueue.step.snapshot.occupancy.at(-1)).toBeGreaterThan(closed.step.snapshot.occupancy.at(-1) ?? 0);
  expect(exitQueue.step.flow.betweenCells[signalBoundary]).toBe(open.step.flow.betweenCells[signalBoundary]);
  expect(slowing.step.flow.betweenCells[signalBoundary]).toBeLessThan(1);
  expect(slowing.step.flow.betweenCells[signalBoundary]).toBeGreaterThan(0.2);
  expect(spillback.step.snapshot.occupancy[signalBoundary]).toBeGreaterThan(slowing.step.snapshot.occupancy[signalBoundary] ?? 0);
  expect(spillback.step.flow.betweenCells[signalBoundary]).toBeLessThan(0.2);
});

it('allows traffic across the bus junction when the receiving section has room', () => {
  expect(BUS_JUNCTION.full.waitingAtLight).toBe(BUS_JUNCTION.room.waitingAtLight);
  expect(BUS_JUNCTION.full.crossingRate).toBe(0);
  expect(BUS_JUNCTION.room.crossingRate).toBeCloseTo(400, 8);
});

it('shows the far end clearing before the signal and the entrance', () => {
  const open = openRoad();
  const backedUp = nextObservation(nextObservation(nextObservation(nextObservation(open))));
  const reopened = nextObservation(backedUp);
  const exitDraining = nextObservation(reopened);
  const lightRecovering = nextObservation(exitDraining);
  const recovered = nextObservation(lightRecovering);
  const signal = open.approachCells - 1;

  expect(reopened.step.flow.departed).toBeGreaterThan(0);
  expect(exitDraining.step.snapshot.occupancy.at(-1)).toBeLessThan(8);
  expect(exitDraining.step.flow.betweenCells[signal]).toBeLessThan(0.2);
  expect(lightRecovering.step.flow.betweenCells[signal]).toBeGreaterThan(1);
  expect(lightRecovering.step.snapshot.waitingOutside).toBeGreaterThan(0);
  expect(recovered.step.snapshot.waitingOutside).toBe(0);
});

it('replays the last blocked observation without advancing the live road', () => {
  const start = startExperiment();
  expect(toggleCheckpoint(start)).toBe(start);

  let run = start;
  for (let index = 0; index < 4; index++) run = advanceExperiment(run);
  const blocked = run.latest;
  expect(blocked.kind).toBe('spillback');
  expect(toggleCheckpoint(run)).toBe(run);

  const reopened = advanceExperiment(run);
  const draining = advanceExperiment(reopened);
  const replay = toggleCheckpoint(draining);
  expect(replay).toMatchObject({
    kind: 'after-reopening',
    beforeReopening: blocked,
    latest: draining.latest,
    view: 'checkpoint',
  });
  expect(advanceExperiment(replay)).toBe(replay);
  expect(toggleCheckpoint(replay)).toEqual(draining);
  expect(startExperiment()).toEqual(start);
});
