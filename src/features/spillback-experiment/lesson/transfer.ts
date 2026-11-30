import { CELL_STORAGE, ROAD_CELL } from '../simulation/config';
import { sampleCrossing } from './junction-sample';

function sample(vehiclesAhead: number) {
  const { upstream, crossed } = sampleCrossing({ upstream: 6, downstream: vehiclesAhead, arrivals: 0 });
  return {
    waitingAtLight: upstream,
    spaceAhead: CELL_STORAGE - vehiclesAhead,
    crossingRate: crossed / ROAD_CELL.stepHours,
  };
}

export const BUS_JUNCTION = {
  full: sample(CELL_STORAGE),
  room: sample(CELL_STORAGE - 4),
};
