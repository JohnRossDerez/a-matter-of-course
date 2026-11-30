import { createRoadSnapshot, stepRoad } from '../simulation/model';

export function sampleCrossing({ upstream, downstream, arrivals }: {
  upstream: number;
  downstream: number;
  arrivals: number;
}) {
  const snapshot = createRoadSnapshot([upstream, downstream]);
  const { flow } = stepRoad(snapshot, { attemptedArrivals: arrivals, exit: 'open' });
  const [crossed] = flow.betweenCells;
  if (crossed === undefined || flow.betweenCells.length !== 1) {
    throw new Error('A two-cell junction sample requires exactly one internal flow.');
  }
  return { upstream, downstream, arrivals, crossed };
}
