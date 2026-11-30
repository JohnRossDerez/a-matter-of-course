import { RING_PRESETS } from '../simulation/config';
import { metersPerSecond, seconds } from '../simulation/units';

export const TRANSFER_CONFIG = RING_PRESETS.lowerResponse;
export const TRANSFER_DISTURBANCE = {
  kind: 'speed-reduction', vehicleIndex: 0, amount: metersPerSecond(1),
} as const;
export const TRANSFER_TIMES = [seconds(300), seconds(310)] as const;
export const SLOW_BELOW = metersPerSecond(TRANSFER_CONFIG.desiredSpeed * 0.25);
