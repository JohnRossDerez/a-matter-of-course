import { CELL_STORAGE, RECEIVING_FRACTION, ROAD_CELL, SENDING_FRACTION, STEP_CAPACITY } from '../simulation/config';
import { sampleCrossing } from './junction-sample';

export { CELL_STORAGE } from '../simulation/config';

const SAMPLE_FLOW = 200 * ROAD_CELL.stepHours;
const SPARSE_OCCUPANCY = SAMPLE_FLOW / SENDING_FRACTION;

export const CROSSINGS = {
  A: sampleCrossing({
    upstream: SPARSE_OCCUPANCY,
    downstream: SPARSE_OCCUPANCY,
    arrivals: SAMPLE_FLOW,
  }),
  B: sampleCrossing({
    upstream: 8,
    downstream: CELL_STORAGE - SAMPLE_FLOW / RECEIVING_FRACTION,
    arrivals: STEP_CAPACITY,
  }),
} as const;

export type CrossingCase = (typeof CROSSINGS)[keyof typeof CROSSINGS];

export const CROSSING_B_WITH_ROOM = sampleCrossing({
  upstream: CROSSINGS.B.upstream,
  downstream: CROSSINGS.B.downstream - 4,
  arrivals: CROSSINGS.B.arrivals,
});
