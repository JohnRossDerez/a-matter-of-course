import { COMPARISON_DISTURBANCE, RING_PRESETS } from './config';
import { meters, metersPerSecond, metersPerSecondSquared, seconds } from './units';
import type { Meters, MetersPerSecond, Seconds } from './units';
import type {
  BallisticEndpoint,
  BallisticInput,
  ComparisonFailure,
  Disturbance,
  Result,
  RingComparison,
  RingConfig,
  RingFailure,
  RingRun,
  RingState,
  RingStep,
  RingVehicle,
  SweptGap,
  TrajectoryFailure,
} from './types';
const success = <T>(value: T): Result<T, never> => ({ kind: 'success', value });
const failure = <E>(error: E): Result<never, E> => ({ kind: 'failure', error });

function idmResidual(speedRatio: number, gapRatio: number): number {
  return 1 - speedRatio ** 4 - gapRatio ** 2;
}

export function findEquilibriumSpeed(config: RingConfig): MetersPerSecond {
  const gap = config.circumference / config.vehicleCount - config.vehicleLength;
  let low = 0;
  let high: number = config.desiredSpeed;
  for (let iteration = 0; iteration < 100; iteration += 1) {
    const middle = (low + high) / 2;
    const desiredGap = config.minimumGap + middle * config.headway;
    const residual = idmResidual(middle / config.desiredSpeed, desiredGap / gap);
    if (residual > 0) {
      low = middle;
    } else {
      high = middle;
    }
  }
  return metersPerSecond((low + high) / 2);
}

function freezeState(tick: number, vehicles: RingVehicle[]): RingState {
  return Object.freeze({ tick, vehicles: Object.freeze(vehicles) });
}

export function createInitialState(
  config: RingConfig,
  disturbance: Disturbance,
): Result<RingState> {
  const speed = findEquilibriumSpeed(config);
  if (disturbance.kind === 'speed-reduction'
    && (!Number.isInteger(disturbance.vehicleIndex)
      || disturbance.vehicleIndex < 0
      || disturbance.vehicleIndex >= config.vehicleCount
      || disturbance.amount > speed)) {
    return failure({
      kind: 'invalid-initial-state',
      reason: 'Invalid one-time speed reduction.',
    });
  }
  return success(freezeState(
    0,
    Array.from({ length: config.vehicleCount }, (_, index) => Object.freeze({
      position: meters(index * config.circumference / config.vehicleCount),
      speed: metersPerSecond(
        speed - (disturbance.kind === 'speed-reduction'
          && index === disturbance.vehicleIndex ? disturbance.amount : 0),
      ),
    })),
  ));
}

function gapAt(
  config: RingConfig,
  vehicles: readonly RingVehicle[],
  index: number,
): number {
  const follower = vehicles[index];
  const leader = vehicles[(index + 1) % config.vehicleCount];
  // Entry checks establish the count; indexed access still includes undefined.
  if (!follower || !leader) {
    return NaN;
  }
  return leader.position + (index === config.vehicleCount - 1 ? config.circumference : 0)
    - follower.position - config.vehicleLength;
}

function validateState(
  config: RingConfig,
  state: RingState,
  requireInitial: boolean,
): Result<RingState> {
  const invalid = (reason: string) => failure({
    kind: 'invalid-initial-state',
    reason,
  } satisfies RingFailure);
  if (!Number.isInteger(state.tick)
    || state.tick < 0
    || state.tick > config.duration / config.step
    || (requireInitial && state.tick !== 0)
    || state.vehicles.length !== config.vehicleCount) {
    return invalid('Expected a matching time grid, tick, and vehicle count.');
  }
  for (let index = 0; index < state.vehicles.length; index += 1) {
    const gap = gapAt(config, state.vehicles, index);
    if (!Number.isFinite(gap) || gap <= 0) {
      return invalid('Nonpositive ordered boundary gap at vehicle ' + index + '.');
    }
  }
  return success(freezeState(
    state.tick,
    state.vehicles.map(vehicle => Object.freeze({
      position: vehicle.position,
      speed: vehicle.speed,
    })),
  ));
}

function stoppingTime(motion: BallisticInput): number {
  return motion.acceleration < 0 ? -motion.speed / motion.acceleration : Infinity;
}

function displacement(motion: BallisticInput, time: number): number {
  const movingTime = Math.min(time, stoppingTime(motion));
  return motion.speed * movingTime + 0.5 * motion.acceleration * movingTime * movingTime;
}

function speedAt(motion: BallisticInput, time: number): number {
  return time >= stoppingTime(motion) ? 0 : motion.speed + motion.acceleration * time;
}

export function ballisticMotion(
  motion: BallisticInput,
  duration: Seconds,
): Result<BallisticEndpoint, TrajectoryFailure> {
  const distance = displacement(motion, duration);
  const speed = speedAt(motion, duration);
  if (!Number.isFinite(distance) || !Number.isFinite(speed) || distance < 0 || speed < 0) {
    return failure({
      kind: 'nonfinite-calculation',
      values: { distance, speed, acceleration: motion.acceleration },
    });
  }
  return success(Object.freeze({
    distance: meters(distance),
    speed: metersPerSecond(speed),
  }));
}

export function minimumSweptGap(input: Readonly<{
  gap: Meters;
  follower: BallisticInput;
  leader: BallisticInput;
  duration: Seconds;
}>): Result<SweptGap, TrajectoryFailure> {
  const { gap, follower, leader, duration } = input;
  const cuts = [
    0,
    duration,
    Math.min(duration, stoppingTime(follower)),
    Math.min(duration, stoppingTime(leader)),
  ].sort((left, right) => left - right);
  let minimum: number = gap;
  let minimumTime = 0;
  const inspect = (time: number) => {
    const value = gap + displacement(leader, time) - displacement(follower, time);
    if (!Number.isFinite(value)) {
      minimum = NaN;
      minimumTime = time;
    } else if (value < minimum) {
      minimum = value;
      minimumTime = time;
    }
  };
  for (let index = 1; index < cuts.length; index += 1) {
    const start = cuts[index - 1];
    const end = cuts[index];
    if (start === undefined || end === undefined || end <= start) {
      continue;
    }
    inspect(start);
    inspect(end);
    const relativeSpeed = speedAt(leader, start) - speedAt(follower, start);
    const relativeAcceleration = (start < stoppingTime(leader) ? leader.acceleration : 0)
      - (start < stoppingTime(follower) ? follower.acceleration : 0);
    if (relativeAcceleration !== 0) {
      const stationary = start - relativeSpeed / relativeAcceleration;
      if (stationary > start && stationary < end) {
        inspect(stationary);
      }
    }
  }
  if (!Number.isFinite(minimum)) {
    return failure({
      kind: 'nonfinite-calculation',
      values: { gap: minimum, time: minimumTime },
    });
  }
  if (minimum <= 0) {
    return failure({
      kind: 'nonpositive-trajectory-gap',
      gap: minimum,
      time: minimumTime,
    });
  }
  return success(Object.freeze({
    gap: meters(minimum),
    time: seconds(minimumTime),
  }));
}

function integrate(config: RingConfig, previous: RingState): Result<RingStep> {
  const motions: BallisticInput[] = [];
  for (const [index, vehicle] of previous.vehicles.entries()) {
    const leader = previous.vehicles[(index + 1) % config.vehicleCount];
    if (!leader) {
      return failure({ kind: 'invalid-initial-state', reason: 'Missing leader.' });
    }
    const gap = gapAt(config, previous.vehicles, index);
    const desiredGap = config.minimumGap + Math.max(0, vehicle.speed * config.headway
      + vehicle.speed * (vehicle.speed - leader.speed) / (2 * Math.sqrt(config.response * config.braking)));
    const acceleration = config.response * idmResidual(vehicle.speed / config.desiredSpeed, desiredGap / gap);
    if (!Number.isFinite(acceleration)) {
      return failure({
        kind: 'nonfinite-calculation',
        tick: previous.tick,
        vehicleIndex: index,
        values: {
          acceleration,
          gap,
          speed: vehicle.speed,
          leaderSpeed: leader.speed,
          desiredGap,
        },
      });
    }
    motions.push({
      speed: vehicle.speed,
      acceleration: metersPerSecondSquared(acceleration),
    });
  }
  let swept = Infinity;
  const vehicles: RingVehicle[] = [];
  for (const [index, vehicle] of previous.vehicles.entries()) {
    const motion = motions[index];
    const leader = motions[(index + 1) % config.vehicleCount];
    if (!motion || !leader) {
      return failure({
        kind: 'invalid-initial-state',
        reason: 'Missing ballistic motion.',
      });
    }
    const pair = minimumSweptGap({
      gap: meters(gapAt(config, previous.vehicles, index)),
      follower: motion,
      leader,
      duration: config.step,
    });
    if (pair.kind === 'failure') {
      return failure({ ...pair.error, tick: previous.tick, vehicleIndex: index });
    }
    swept = Math.min(swept, pair.value.gap);
    const endpoint = ballisticMotion(motion, config.step);
    if (endpoint.kind === 'failure') {
      return failure({ ...endpoint.error, tick: previous.tick, vehicleIndex: index });
    }
    const position = vehicle.position + endpoint.value.distance;
    if (!Number.isFinite(position)) {
      return failure({
        kind: 'nonfinite-calculation',
        tick: previous.tick,
        vehicleIndex: index,
        values: { position },
      });
    }
    vehicles.push(Object.freeze({
      position: meters(position),
      speed: endpoint.value.speed,
    }));
  }
  // Check stored endpoints too. Rounding must not publish overlap.
  for (let index = 0; index < vehicles.length; index += 1) {
    const gap = gapAt(config, vehicles, index);
    if (gap <= 0) {
      return failure({
        kind: 'nonpositive-trajectory-gap',
        tick: previous.tick,
        vehicleIndex: index,
        gap,
        time: config.step,
      });
    }
    if (!Number.isFinite(gap)) {
      return failure({
        kind: 'nonfinite-calculation',
        tick: previous.tick,
        vehicleIndex: index,
        values: { gap },
      });
    }
  }
  return success({
    state: freezeState(previous.tick + 1, vehicles),
    minimumSweptGap: meters(swept),
  });
}

export function stepRing(config: RingConfig, previous: RingState): Result<RingStep> {
  const state = validateState(config, previous, false);
  if (state.kind === 'failure') {
    return state;
  }
  if (state.value.tick >= config.duration / config.step) {
    return failure({
      kind: 'invalid-initial-state',
      reason: 'Cannot step beyond the configured final tick.',
    });
  }
  return integrate(config, state.value);
}

function populationSpeedSd(state: RingState): MetersPerSecond {
  const mean = state.vehicles.reduce((sum, vehicle) => sum + vehicle.speed, 0)
    / state.vehicles.length;
  const variance = state.vehicles.reduce((sum, vehicle) => sum + (vehicle.speed - mean) ** 2, 0)
    / state.vehicles.length;
  return metersPerSecond(Math.sqrt(variance));
}

function boundaryMinimum(config: RingConfig, state: RingState): number {
  let minimum = Infinity;
  for (let index = 0; index < state.vehicles.length; index += 1) {
    minimum = Math.min(minimum, gapAt(config, state.vehicles, index));
  }
  return minimum;
}

export function simulateRing(config: RingConfig, initial: RingState): Result<RingRun> {
  const checkedState = validateState(config, initial, true);
  if (checkedState.kind === 'failure') {
    return checkedState;
  }
  let state = checkedState.value;
  const samples: RingState[] = [state];
  let boundary = boundaryMinimum(config, state);
  let swept = boundary;
  for (let tick = 0; tick < config.duration / config.step; tick += 1) {
    const next = integrate(config, state);
    if (next.kind === 'failure') {
      return next;
    }
    state = next.value.state;
    samples.push(state);
    boundary = Math.min(boundary, boundaryMinimum(config, state));
    swept = Math.min(swept, next.value.minimumSweptGap, boundary);
  }
  const diagnostics = Object.freeze({
    initialSpeedSd: populationSpeedSd(checkedState.value),
    finalSpeedSd: populationSpeedSd(state),
    minimumBoundaryGap: meters(boundary),
    minimumSweptGap: meters(swept),
  });
  return success(Object.freeze({
    config,
    samples: Object.freeze(samples),
    diagnostics,
  }));
}

// Both runs own the same initialization and grid; only response differs.
export function simulateComparison(
  step: 0.05 | 0.1 = 0.05,
): Result<RingComparison, ComparisonFailure> {
  const run = (response: 'lowerResponse' | 'higherResponse'): Result<RingRun> => {
    const config = { ...RING_PRESETS[response], step: seconds(step) };
    const initial = createInitialState(config, COMPARISON_DISTURBANCE);
    return initial.kind === 'failure' ? initial : simulateRing(config, initial.value);
  };
  const lower = run('lowerResponse');
  if (lower.kind === 'failure') {
    return failure({
      kind: 'response-failure',
      response: 'lowerResponse',
      cause: lower.error,
    });
  }
  const higher = run('higherResponse');
  if (higher.kind === 'failure') {
    return failure({
      kind: 'response-failure',
      response: 'higherResponse',
      cause: higher.error,
    });
  }
  const lowerSd = lower.value.diagnostics.finalSpeedSd;
  const higherSd = higher.value.diagnostics.finalSpeedSd;
  if (![
    lowerSd,
    higherSd,
    lower.value.diagnostics.initialSpeedSd,
    higher.value.diagnostics.initialSpeedSd,
  ].every(Number.isFinite)
    || lowerSd <= lower.value.diagnostics.initialSpeedSd
    || higherSd >= higher.value.diagnostics.initialSpeedSd) {
    return failure({
      kind: 'unexpected-comparison',
      lowerFinalSd: lowerSd,
      higherFinalSd: higherSd,
    });
  }
  return success(Object.freeze({
    lowerResponse: lower.value,
    higherResponse: higher.value,
  }));
}
