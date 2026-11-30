import { beforeAll, describe, expect, it } from 'vitest';
import {
  ballisticMotion,
  createInitialState,
  findEquilibriumSpeed,
  minimumSweptGap,
  simulateComparison,
  simulateRing,
  stepRing,
} from './model';
import type { BallisticInput, Result, RingComparison, RingRun, RingState } from './types';
import { RING_PRESETS } from './config';
import { meters, metersPerSecond, metersPerSecondSquared, seconds } from './units';
function unwrap<T, E>(result: Result<T, E>): T {
  if (result.kind === 'failure') throw new Error(JSON.stringify(result.error));
  return result.value;
}
function at<T>(values: readonly T[], index: number): T {
  const value = values[index];
  if (value === undefined) throw new Error('Missing test sample at ' + index);
  return value;
}
function motion(speed: number, acceleration: number): BallisticInput {
  return { speed: metersPerSecond(speed), acceleration: metersPerSecondSquared(acceleration) };
}
function sweep(gap: number, follower: BallisticInput, leader: BallisticInput, duration = 1) {
  return minimumSweptGap({ gap: meters(gap), follower, leader, duration: seconds(duration) });
}
function uniformState(speed: number): RingState {
  return {
    tick: 0,
    vehicles: Array.from({ length: 22 }, (_, index) => ({ position: meters(index * 20), speed: metersPerSecond(speed) })),
  };
}
function sampledMinimum(run: RingRun, includeFinal: boolean): number {
  let minimum = Infinity;
  const samples = includeFinal ? run.samples : run.samples.slice(0, -1);
  for (const sample of samples) {
    for (let index = 0; index < 22; index += 1) {
      const leader = at(sample.vehicles, (index + 1) % 22);
      const follower = at(sample.vehicles, index);
      minimum = Math.min(minimum, leader.position - follower.position + (index === 21 ? 440 : 0) - 5);
    }
  }
  return minimum;
}

let baseline: RingComparison;
let coarse: RingComparison;
beforeAll(() => {
  baseline = unwrap(simulateComparison());
  coarse = unwrap(simulateComparison(0.1));
}, 20000);

describe('C1 reference evidence', () => {
  it('solves the published equilibrium and independent residual', () => {
    for (const config of Object.values(RING_PRESETS)) {
      const speed = findEquilibriumSpeed(config);
      expect(Math.abs(speed - 8.078825632311993)).toBeLessThan(1e-8);
      expect(Math.abs(1 - (speed / 13.9) ** 4 - ((2 + 1.5 * speed) / 15) ** 2)).toBeLessThan(1e-12);
    }
  });

  it('retains the complete baseline grid and one shared disturbed initial condition', () => {
    const { lowerResponse, higherResponse } = baseline;
    expect(lowerResponse.samples).toHaveLength(12001);
    expect(higherResponse.samples).toHaveLength(12001);
    expect(at(lowerResponse.samples, 0)).toEqual(at(higherResponse.samples, 0));
    expect(lowerResponse.config).toEqual({ ...higherResponse.config, response: 0.3 });
    const initial = at(lowerResponse.samples, 0);
    expect(at(initial.vehicles, 0).speed).toBeCloseTo(7.578825632311993, 10);
    expect(at(initial.vehicles, 1).speed).toBeCloseTo(8.078825632311993, 10);
    expect(lowerResponse.diagnostics.initialSpeedSd).toBeCloseTo(0.10414944761263273, 8);
    expect(higherResponse.diagnostics.initialSpeedSd).toBeCloseTo(0.10414944761263273, 8);
    expect(at(lowerResponse.samples, 12000).tick * lowerResponse.config.step).toBe(600);
    expect(Object.isFrozen(lowerResponse.samples)).toBe(true);
    expect(Object.isFrozen(initial.vehicles)).toBe(true);
    expect(Object.isFrozen(at(initial.vehicles, 0))).toBe(true);
  });

  it('reproduces the independent-language final SD values and observed growth/damping', () => {
    expect(Math.abs(baseline.lowerResponse.diagnostics.finalSpeedSd - 3.776021810464435)).toBeLessThan(1e-5);
    expect(Math.abs(baseline.higherResponse.diagnostics.finalSpeedSd - 0.00014765719712770716)).toBeLessThan(1e-6);
    expect(baseline.lowerResponse.diagnostics.finalSpeedSd).toBeGreaterThan(baseline.lowerResponse.diagnostics.initialSpeedSd);
    expect(baseline.higherResponse.diagnostics.finalSpeedSd).toBeLessThan(baseline.higherResponse.diagnostics.initialSpeedSd);
    // Independently recompute population SD from published states, without using diagnostics.
    for (const run of Object.values(baseline)) {
      const speeds = at(run.samples, 12000).vehicles.map(vehicle => vehicle.speed);
      const mean = speeds.reduce((sum, speed) => sum + speed, 0) / 22;
      const sd = Math.sqrt(speeds.reduce((sum, speed) => sum + (speed - mean) ** 2, 0) / 22);
      expect(run.diagnostics.finalSpeedSd).toBe(sd);
    }
  });

  it('reproduces the old Python gap diagnostic explicitly excluding the final boundary', () => {
    expect(Math.abs(sampledMinimum(baseline.lowerResponse, false) - 1.2511672968262815)).toBeLessThan(1e-4);
    expect(Math.abs(sampledMinimum(baseline.higherResponse, false) - 14.687347183439329)).toBeLessThan(1e-4);
  });

  it('includes the final boundary in production diagnostics and records the swept minimum separately', () => {
    for (const run of [...Object.values(baseline), ...Object.values(coarse)]) {
      expect(run.diagnostics.minimumBoundaryGap).toBe(sampledMinimum(run, true));
      expect(run.diagnostics.minimumSweptGap).toBeGreaterThan(0);
      expect(run.diagnostics.minimumSweptGap).toBeLessThanOrEqual(run.diagnostics.minimumBoundaryGap);
    }
  });

  it('checks the 0.1 s references and the specified step sensitivity', () => {
    expect(coarse.lowerResponse.samples).toHaveLength(6001);
    expect(coarse.higherResponse.samples).toHaveLength(6001);
    expect(Math.abs(coarse.lowerResponse.diagnostics.finalSpeedSd - 3.7744367962971466)).toBeLessThan(1e-5);
    expect(Math.abs(coarse.higherResponse.diagnostics.finalSpeedSd - 0.0001504488301303149)).toBeLessThan(1e-6);
    expect(Math.abs(coarse.lowerResponse.diagnostics.finalSpeedSd / baseline.lowerResponse.diagnostics.finalSpeedSd - 1)).toBeLessThan(0.001);
    expect(Math.abs(coarse.higherResponse.diagnostics.finalSpeedSd - baseline.higherResponse.diagnostics.finalSpeedSd)).toBeLessThan(1e-5);
  });

  it('conserves ring gaps and stable identities with finite nonnegative forward motion at every boundary', () => {
    let maximumGapSumError = 0;
    let allFinite = true;
    let allForward = true;
    let allPositiveGaps = true;
    let allCountsAndTicksMatch = true;
    for (const run of [...Object.values(baseline), ...Object.values(coarse)]) {
      for (const [tick, sample] of run.samples.entries()) {
        allCountsAndTicksMatch &&= sample.vehicles.length === 22 && sample.tick === tick;
        let gapSum = 0;
        for (const [index, vehicle] of sample.vehicles.entries()) {
          const leader = at(sample.vehicles, (index + 1) % 22);
          const gap = leader.position - vehicle.position + (index === 21 ? 440 : 0) - 5;
          gapSum += gap;
          allFinite &&= Number.isFinite(vehicle.position) && Number.isFinite(vehicle.speed) && vehicle.speed >= 0;
          allPositiveGaps &&= gap > 0;
          if (tick > 0) allForward &&= vehicle.position >= at(at(run.samples, tick - 1).vehicles, index).position;
        }
        maximumGapSumError = Math.max(maximumGapSumError, Math.abs(gapSum - 330));
      }
    }
    expect(allCountsAndTicksMatch).toBe(true);
    expect(allFinite).toBe(true);
    expect(allForward).toBe(true);
    expect(allPositiveGaps).toBe(true);
    expect(maximumGapSumError).toBeLessThan(1e-8);
    expect(at(at(baseline.lowerResponse.samples, 12000).vehicles, 0).position).toBeGreaterThan(440);
  });

  it('preserves unperturbed symmetry for both responses through 600 seconds', () => {
    for (const config of Object.values(RING_PRESETS)) {
      const initial = unwrap(createInitialState(config, { kind: 'none' }));
      const run = unwrap(simulateRing(config, initial));
      const expectedSpeed = 8.078825632311993;
      let maximumSpeedError = 0;
      let maximumGapError = 0;
      for (const sample of run.samples) {
        for (const [index, vehicle] of sample.vehicles.entries()) {
          const leader = at(sample.vehicles, (index + 1) % 22);
          maximumSpeedError = Math.max(maximumSpeedError, Math.abs(vehicle.speed - expectedSpeed));
          maximumGapError = Math.max(maximumGapError, Math.abs(leader.position - vehicle.position + (index === 21 ? 440 : 0) - 20));
        }
      }
      expect(maximumSpeedError).toBeLessThan(1e-6);
      expect(maximumGapError).toBeLessThan(1e-6);
    }
  });

  it('is deterministic across every vehicle of every sample in a repeated run', () => {
    const initial = at(baseline.lowerResponse.samples, 0);
    const repeated = unwrap(simulateRing(RING_PRESETS.lowerResponse, initial));
    // Scalar loop avoids constructing a second giant assertion diff.
    let identical = repeated.samples.length === baseline.lowerResponse.samples.length;
    for (const [tick, sample] of repeated.samples.entries()) {
      const original = at(baseline.lowerResponse.samples, tick);
      identical &&= sample.tick === original.tick;
      for (const [index, vehicle] of sample.vehicles.entries()) {
        const other = at(original.vehicles, index);
        identical &&= vehicle.position === other.position && vehicle.speed === other.speed;
      }
    }
    expect(identical).toBe(true);
    expect(repeated.diagnostics).toEqual(baseline.lowerResponse.diagnostics);
  });

  it('uses simultaneous prior-state accelerations including the wraparound leader', () => {
    const initial = uniformState(0);
    const snapshot = structuredClone(initial);
    const stepped = unwrap(stepRing(RING_PRESETS.lowerResponse, initial)).state;
    // At rest, the analytic acceleration is 0.3 * (1 - (2/15)^2).
    for (const [index, vehicle] of stepped.vehicles.entries()) {
      expect(vehicle.speed).toBeCloseTo(0.014733333333333334, 14);
      expect(vehicle.position).toBeCloseTo(index * 20 + 0.00036833333333333337, 12);
    }
    expect(initial).toEqual(snapshot);
    expect(stepped.tick).toBe(1);
  });
});

describe('ballistic trajectories with independent hand-computable answers', () => {
  it('stops at 0.5 s, travels 0.5 m, and remains stopped', () => {
    expect(unwrap(ballisticMotion(motion(2, -4), seconds(1)))).toEqual({ distance: 0.5, speed: 0 });
    expect(unwrap(ballisticMotion(motion(2, -4), seconds(2)))).toEqual({ distance: 0.5, speed: 0 });
    expect(unwrap(ballisticMotion(motion(0, -4), seconds(1)))).toEqual({ distance: 0, speed: 0 });
    expect(unwrap(ballisticMotion(motion(2, 0), seconds(1)))).toEqual({ distance: 2, speed: 2 });
    expect(unwrap(ballisticMotion(motion(2, 4), seconds(1)))).toEqual({ distance: 4, speed: 6 });
    expect(unwrap(ballisticMotion(motion(2, -4), seconds(0)))).toEqual({ distance: 0, speed: 2 });
  });

  it('rejects g(t) = 1 - 4t + 4t^2 despite positive endpoints', () => {
    expect(sweep(1, motion(4, 0), motion(0, 8))).toEqual({
      kind: 'failure', error: { kind: 'nonpositive-trajectory-gap', gap: 0, time: 0.5 },
    });
    expect(sweep(0.5, motion(4, 0), motion(0, 8))).toEqual({
      kind: 'failure', error: { kind: 'nonpositive-trajectory-gap', gap: -0.5, time: 0.5 },
    });
  });

  it('finds the interior minimum of g(t) = 2 - t + t^2', () => {
    expect(unwrap(sweep(2, motion(2, 0), motion(1, 2)))).toEqual({ gap: 1.75, time: 0.5 });
  });

  it('splits at a single stopping breakpoint and checks zero-duration gaps', () => {
    expect(unwrap(sweep(1, motion(2, -4), motion(0, 0)))).toEqual({ gap: 0.5, time: 0.5 });
    expect(unwrap(sweep(2, motion(4, 0), motion(0, 8), 0))).toEqual({ gap: 2, time: 0 });
    expect(sweep(0, motion(0, 0), motion(0, 0), 0)).toMatchObject({ kind: 'failure', error: { kind: 'nonpositive-trajectory-gap' } });
  });

  it('checks both stopping times with the leader stopping first', () => {
    // Leader stops at 1/4 s after 1/8 m. Follower stops at 1 s after 1 m.
    expect(unwrap(sweep(1, motion(2, -2), motion(1, -4), 2))).toEqual({ gap: 0.125, time: 1 });
    const collision = sweep(0.8, motion(2, -2), motion(1, -4), 2);
    expect(collision).toMatchObject({ kind: 'failure', error: { kind: 'nonpositive-trajectory-gap', time: 1 } });
    if (collision.kind === 'failure' && collision.error.kind === 'nonpositive-trajectory-gap') {
      expect(collision.error.gap).toBeCloseTo(-0.075, 14);
    }
  });

  it('checks both stopping times with an earlier interior minimum and later recovery', () => {
    // On [0, 1/2], g(t) = 1 - t + 1.5 t^2; follower then leader stop.
    const result = unwrap(sweep(1, motion(2, -4), motion(1, -1), 2));
    expect(result.time).toBeCloseTo(1 / 3, 14);
    expect(result.gap).toBeCloseTo(5 / 6, 14);
    expect(unwrap(sweep(2, motion(0, 0), motion(0, 0)))).toEqual({ gap: 2, time: 0 });
  });

  it('reports nonfinite arithmetic rather than publishing a trajectory', () => {
    expect(ballisticMotion(motion(1e308, 1e308), seconds(10))).toMatchObject({ kind: 'failure', error: { kind: 'nonfinite-calculation' } });
    expect(sweep(1, motion(1e308, 1e308), motion(0, 0), 10)).toMatchObject({ kind: 'failure', error: { kind: 'nonfinite-calculation' } });
  });
});

describe('validated boundaries and contextual failures', () => {
  it('has honest finite unit constructors with domain-appropriate signs', () => {
    expect(meters(-5)).toBe(-5);
    expect(metersPerSecondSquared(-4)).toBe(-4);
    expect(seconds(0)).toBe(0);
    expect(metersPerSecond(0)).toBe(0);
    for (const value of [NaN, Infinity, -Infinity]) {
      expect(() => meters(value)).toThrow(RangeError);
      expect(() => seconds(value)).toThrow(RangeError);
      expect(() => metersPerSecond(value)).toThrow(RangeError);
      expect(() => metersPerSecondSquared(value)).toThrow(RangeError);
    }
    expect(() => seconds(-1)).toThrow(RangeError);
    expect(() => metersPerSecond(-1)).toThrow(RangeError);
  });

  it('rejects invalid ticks, vehicle counts, and ordered gaps', () => {
    const initial = uniformState(0);
    const changedPosition = (index: number, position: number): RingState => ({
      tick: 0,
      vehicles: initial.vehicles.map((vehicle, i) => i === index
        ? { ...vehicle, position: meters(position) }
        : vehicle),
    });
    const invalidStates: RingState[] = [
      { ...initial, tick: -1 },
      { ...initial, tick: NaN },
      { ...initial, tick: Infinity },
      { ...initial, tick: 0.5 },
      { ...initial, tick: 12001 },
      { ...initial, vehicles: initial.vehicles.slice(1) },
      changedPosition(0, 15),
      changedPosition(0, 40),
      changedPosition(21, 436),
    ];
    for (const state of invalidStates) {
      expect(stepRing(RING_PRESETS.lowerResponse, state)).toMatchObject({
        kind: 'failure',
        error: { kind: 'invalid-initial-state' },
      });
      expect(simulateRing(RING_PRESETS.lowerResponse, state)).toMatchObject({
        kind: 'failure',
        error: { kind: 'invalid-initial-state' },
      });
    }
    expect(simulateRing(RING_PRESETS.lowerResponse, {
      ...initial,
      tick: 1,
    })).toMatchObject({
      kind: 'failure',
      error: { kind: 'invalid-initial-state' },
    });
    expect(stepRing(RING_PRESETS.lowerResponse, {
      ...initial,
      tick: 12000,
    })).toMatchObject({
      kind: 'failure',
      error: { kind: 'invalid-initial-state' },
    });
  });
  it('validates disturbance identity and prevents negative initial speeds', () => {
    for (const [vehicleIndex, amount] of [[-1, 0.5], [NaN, 0.5], [22, 0.5], [0.5, 0.5], [0, 9]]) {
      if (vehicleIndex === undefined || amount === undefined) throw new Error('Missing test fixture');
      expect(createInitialState(RING_PRESETS.lowerResponse, {
        kind: 'speed-reduction', vehicleIndex, amount: metersPerSecond(amount),
      })).toMatchObject({ kind: 'failure', error: { kind: 'invalid-initial-state' } });
    }
  });

  it('returns a numerical failure with tick and vehicle and no partial evidence', () => {
    const bad = uniformState(1e100);
    for (const result of [stepRing(RING_PRESETS.lowerResponse, bad), simulateRing(RING_PRESETS.lowerResponse, bad)]) {
      expect(result).toMatchObject({
        kind: 'failure', error: { kind: 'nonfinite-calculation', tick: 0, vehicleIndex: 0, values: { speed: 1e100 } },
      });
      expect('value' in result).toBe(false);
      expect('samples' in result).toBe(false);
    }
  });
});
