import { createInitialState, simulateRing } from '../simulation/model';
import type { Result, RingVehicle } from '../simulation/types';
import { TRANSFER_CONFIG, TRANSFER_DISTURBANCE, TRANSFER_TIMES, SLOW_BELOW } from './transfer-config';
import { TRANSFER_FEEDBACK } from './transfer-content';
import type { Direction, SlowRegion, TransferAnswer, TransferDraft, TransferEvidence } from './transfer-types';

// The shortest road arc contains the slow cars even when they straddle 0 m.
// Its center is the circular mean of those cars' positions, not the arc midpoint.
export function slowRegion(vehicles: readonly RingVehicle[], circumference: number, below: number): SlowRegion | null {
  const positions = vehicles.filter(car => car.speed < below)
    .map(car => car.position % circumference).sort((a, b) => a - b);
  if (positions.length === 0) return null;

  let largestGap = -1;
  let start = 0;
  let end = 0;
  positions.forEach((position, index) => {
    const next = positions[(index + 1) % positions.length];
    if (next === undefined) return;
    const gap = positions.length === 1 ? circumference
      : (next - position + circumference) % circumference;
    if (gap > largestGap) {
      largestGap = gap;
      start = next;
      end = position < next ? position + circumference : position;
    }
  });

  const angles = positions.map(position => position / circumference * Math.PI * 2);
  const x = angles.reduce((sum, angle) => sum + Math.cos(angle), 0);
  const y = angles.reduce((sum, angle) => sum + Math.sin(angle), 0);
  const center = ((Math.atan2(y, x) / (Math.PI * 2) + 1) % 1) * circumference;
  return { start, end, center, count: positions.length };
}

export function prepareTransfer(): Result<TransferEvidence> {
  const initial = createInitialState(TRANSFER_CONFIG, TRANSFER_DISTURBANCE);
  if (initial.kind === 'failure') return initial;
  const result = simulateRing(TRANSFER_CONFIG, initial.value);
  if (result.kind === 'failure') return result;

  const moments = TRANSFER_TIMES.map(time => {
    const sample = result.value.samples[Math.round(time / TRANSFER_CONFIG.step)];
    if (!sample) throw new RangeError('Authored transfer time must be in the prepared run.');
    return { time, vehicles: sample.vehicles };
  });
  const first = moments[0];
  const second = moments[1];
  const firstCar = first?.vehicles[0];
  const secondCar = second?.vehicles[0];
  if (!first || !second || !firstCar || !secondCar) {
    throw new RangeError('Transfer evidence requires two moments and car 0.');
  }

  const circumference = TRANSFER_CONFIG.circumference;
  const firstRegion = slowRegion(first.vehicles, circumference, SLOW_BELOW);
  const secondRegion = slowRegion(second.vehicles, circumference, SLOW_BELOW);
  if (!firstRegion || !secondRegion) {
    return { kind: 'failure', error: {
      kind: 'invalid-initial-state', reason: 'The held-out moments have no slow region.',
    } };
  }
  const carTravel = secondCar.position - firstCar.position;
  const regionShift = ((secondRegion.center - firstRegion.center + circumference * 1.5) % circumference)
    - circumference / 2;
  // The authored feedback describes this specific pair of directions.
  if (directionOf(carTravel) !== 'counterclockwise' || directionOf(regionShift) !== 'clockwise') {
    return { kind: 'failure', error: {
      kind: 'invalid-initial-state', reason: 'The held-out moments do not match the authored transfer directions.',
    } };
  }
  return {
    kind: 'success',
    value: {
      config: TRANSFER_CONFIG,
      moments: [{ ...first, region: firstRegion }, { ...second, region: secondRegion }],
      slowBelow: SLOW_BELOW,
      carTravel,
      regionShift,
    },
  };
}

export function completeTransferDraft(draft: TransferDraft): TransferAnswer | null {
  return draft.car !== null && draft.region !== null
    ? { car: draft.car, region: draft.region }
    : null;
}

export function directionOf(displacement: number): Direction {
  return Math.abs(displacement) < 0.5 ? 'stays-put'
    : displacement > 0 ? 'counterclockwise' : 'clockwise';
}

export function assessTransfer(answer: TransferAnswer, evidence: TransferEvidence) {
  const carDirection = directionOf(evidence.carTravel);
  const regionDirection = directionOf(evidence.regionShift);
  return {
    car: {
      supported: answer.car === carDirection,
      feedback: answer.car === carDirection ? TRANSFER_FEEDBACK.car.correct
        : answer.car === 'stays-put' ? TRANSFER_FEEDBACK.car['stays-put']
          : TRANSFER_FEEDBACK.car.clockwise,
    },
    region: {
      supported: answer.region === regionDirection,
      feedback: answer.region === regionDirection ? TRANSFER_FEEDBACK.region.correct
        : answer.region === 'stays-put' ? TRANSFER_FEEDBACK.region['stays-put']
          : TRANSFER_FEEDBACK.region.counterclockwise,
    },
  };
}
