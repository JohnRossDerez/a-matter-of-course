import { SENDING_FRACTION } from '../simulation/config';
import { createRoadSnapshot, stepRoad } from '../simulation/model';
import type { RoadStep, RoadStepInput } from '../simulation/types';

export const ARRIVALS_PER_STEP = 1;
const DOWNSTREAM_CELLS = 3;
export const APPROACH_CELLS = 2;

export type ObservationKind =
  | 'open' | 'exit-closed' | 'exit-queue' | 'light-slowing' | 'spillback'
  | 'reopened' | 'exit-draining' | 'light-recovering' | 'recovered';

export type Observation = Readonly<{
  kind: ObservationKind;
  step: RoadStep;
  exit: RoadStepInput['exit'];
  approachCells: number;
}>;

export type RoadExperimentState =
  | Readonly<{ kind: 'before-reopening'; latest: Observation }>
  | Readonly<{
      kind: 'after-reopening';
      latest: Observation;
      beforeReopening: Observation;
      view: 'latest' | 'checkpoint';
    }>;

export function openRoad(): Observation {
  const steadyOccupancy = ARRIVALS_PER_STEP / SENDING_FRACTION;
  const initial = createRoadSnapshot(Array<number>(DOWNSTREAM_CELLS + APPROACH_CELLS).fill(steadyOccupancy));
  return {
    kind: 'open',
    step: stepRoad(initial, { attemptedArrivals: ARRIVALS_PER_STEP, exit: 'open' }),
    exit: 'open',
    approachCells: APPROACH_CELLS,
  };
}

function advance(
  current: Observation, kind: ObservationKind, exit: RoadStepInput['exit'], ticks: number,
): Observation {
  const input = { attemptedArrivals: ARRIVALS_PER_STEP, exit };
  let step = stepRoad(current.step.snapshot, input);
  for (let tick = 1; tick < ticks; tick++) step = stepRoad(step.snapshot, input);
  return { kind, step, exit, approachCells: current.approachCells };
}

export function nextObservation(current: Observation): Observation {
  switch (current.kind) {
    case 'open': return advance(current, 'exit-closed', 'closed', 1);
    case 'exit-closed': return advance(current, 'exit-queue', 'closed', 15);
    case 'exit-queue': return advance(current, 'light-slowing', 'closed', 16);
    case 'light-slowing': return advance(current, 'spillback', 'closed', 16);
    case 'spillback': return advance(current, 'reopened', 'open', 1);
    case 'reopened': return advance(current, 'exit-draining', 'open', 7);
    case 'exit-draining': return advance(current, 'light-recovering', 'open', 40);
    case 'light-recovering': return advance(current, 'recovered', 'open', 354);
    case 'recovered': return current;
  }
}

export function startExperiment(): RoadExperimentState {
  return { kind: 'before-reopening', latest: openRoad() };
}

export function advanceExperiment(current: RoadExperimentState): RoadExperimentState {
  if (current.kind === 'after-reopening' && current.view === 'checkpoint') return current;

  const latest = nextObservation(current.latest);
  if (latest === current.latest) return current;

  if (current.kind === 'before-reopening' && latest.kind === 'reopened') {
    return { kind: 'after-reopening', latest, beforeReopening: current.latest, view: 'latest' };
  }
  return { ...current, latest };
}

export function toggleCheckpoint(current: RoadExperimentState): RoadExperimentState {
  if (current.kind === 'before-reopening') return current;
  return { ...current, view: current.view === 'latest' ? 'checkpoint' : 'latest' };
}
