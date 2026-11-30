import type { Disturbance } from './types';
import { meters, metersPerSecond, metersPerSecondSquared, seconds } from './units';
const SHARED_SETTINGS = Object.freeze({
  vehicleCount: 22,
  circumference: meters(440),
  vehicleLength: meters(5),
  desiredSpeed: metersPerSecond(13.9),
  headway: seconds(1.5),
  minimumGap: meters(2),
  braking: metersPerSecondSquared(3),
  step: seconds(0.05),
  duration: seconds(600),
});

export const RING_PRESETS = Object.freeze({
  lowerResponse: Object.freeze({
    ...SHARED_SETTINGS,
    response: metersPerSecondSquared(0.3),
  }),
  higherResponse: Object.freeze({
    ...SHARED_SETTINGS,
    response: metersPerSecondSquared(1.5),
  }),
});

export const COMPARISON_DISTURBANCE = {
  kind: 'speed-reduction',
  vehicleIndex: 0,
  amount: metersPerSecond(0.5),
} as const satisfies Disturbance;
