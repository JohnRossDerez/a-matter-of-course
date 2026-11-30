import { CELL_STORAGE, RECEIVING_FRACTION, SENDING_FRACTION, STEP_CAPACITY } from './config';
import type { RoadSnapshot, RoadStep, RoadStepInput } from './types';

if (Math.max(SENDING_FRACTION, RECEIVING_FRACTION) > 1) {
  throw new RangeError('The road step is too long for the cell length and speeds.');
}

function receiving(occupancy: number): number {
  return Math.min(RECEIVING_FRACTION * (CELL_STORAGE - occupancy), STEP_CAPACITY);
}

export function createRoadSnapshot(occupancy: readonly number[]): RoadSnapshot {
  if (occupancy.length === 0 || Array.from(occupancy).some(count => !Number.isFinite(count) || count < 0 || count > CELL_STORAGE)) {
    throw new RangeError('The road needs at least one cell, with each occupancy within cell storage.');
  }
  return { tick: 0, occupancy: [...occupancy], waitingOutside: 0, attemptedArrivals: 0, departures: 0 };
}

export function stepRoad(previous: RoadSnapshot, input: RoadStepInput): RoadStep {
  const attemptedArrivals = previous.attemptedArrivals + input.attemptedArrivals;
  if (!Number.isFinite(attemptedArrivals) || !Number.isFinite(input.attemptedArrivals) || input.attemptedArrivals < 0) {
    throw new RangeError('Attempted arrivals must be finite and nonnegative.');
  }

  const [firstCell] = previous.occupancy;
  if (firstCell === undefined) throw new RangeError('The road needs at least one cell.');
  const availableAtEntrance = previous.waitingOutside + input.attemptedArrivals;
  const entered = Math.min(availableAtEntrance, receiving(firstCell));
  const exitCapacity = input.exit === 'open' ? STEP_CAPACITY : 0;
  const betweenCells: number[] = [];
  let inflow = entered;

  const occupancy = previous.occupancy.map((count, index, cells) => {
    // Receiving and sending use the occupancies at the start of the step.
    const downstream = cells[index + 1];
    const downstreamCapacity = downstream === undefined ? exitCapacity : receiving(downstream);
    const outflow = Math.min(SENDING_FRACTION * count, STEP_CAPACITY, downstreamCapacity);
    const nextCount = (count - outflow) + inflow;
    if (downstream !== undefined) betweenCells.push(outflow);
    inflow = outflow;
    return nextCount;
  });

  const departed = inflow;
  return {
    snapshot: {
      tick: previous.tick + 1,
      occupancy,
      waitingOutside: availableAtEntrance - entered,
      attemptedArrivals,
      departures: previous.departures + departed,
    },
    flow: { entered, betweenCells, departed },
  };
}
