import { describe, expect, it } from 'vitest';
import { RING_PRESETS } from '../simulation/config';
import { simulateComparison } from '../simulation/model';
import type { RingRun } from '../simulation/types';
import { meters, metersPerSecond, seconds } from '../simulation/units';
import { buildTracePaths, interpolateVehicles, traceX } from './presentation';
import { TRACE } from './config';

function exampleRun(): RingRun {
  return {
    config: { ...RING_PRESETS.lowerResponse, vehicleCount: 1, step: seconds(0.5), duration: seconds(1) },
    samples: [
      { tick: 0, vehicles: [{ position: meters(439), speed: metersPerSecond(2) }] },
      { tick: 1, vehicles: [{ position: meters(441), speed: metersPerSecond(6) }] },
      { tick: 2, vehicles: [{ position: meters(444), speed: metersPerSecond(6) }] },
    ],
    diagnostics: {
      initialSpeedSd: metersPerSecond(0), finalSpeedSd: metersPerSecond(0),
      minimumBoundaryGap: meters(435), minimumSweptGap: meters(435),
    },
  };
}

describe('stored evidence presentation', () => {
  it('interpolates forward through the ring seam, with speeds from the two samples', () => {
    const run = exampleRun();
    expect(interpolateVehicles(run, seconds(0.25))).toEqual([{ position: 0, speed: 4 }]);
    expect(interpolateVehicles(run, seconds(0.125))).toEqual([{ position: 439.5, speed: 3 }]);
    expect(interpolateVehicles(run, seconds(0.75))).toEqual([{ position: 2.5, speed: 6 }]);
  });

  it('retains exact endpoints and clamps inspection beyond the stored duration', () => {
    const run = exampleRun();
    expect(interpolateVehicles(run, seconds(0))).toEqual(run.samples[0]?.vehicles);
    expect(interpolateVehicles(run, seconds(1))).toEqual([{ position: 4, speed: 6 }]);
    expect(interpolateVehicles(run, seconds(100))).toEqual([{ position: 4, speed: 6 }]);
  });

  it('breaks the trace across a wrapped position instead of connecting top and bottom', () => {
    const paths = buildTracePaths(exampleRun());
    const commands = paths.flatMap(path => [...path.d.matchAll(/([ML])([\d.]+),([\d.]+)/g)]);
    expect(commands.map(command => command[1])).toEqual(['M', 'M', 'L']);
    expect(commands.map(command => Number(command[2]))).toEqual([44, 314, 584]);
    expect(paths.every(path => path.vehicleIndex === 0)).toBe(true);
  });

  it('does not mutate input trajectories while interpolating or building paths', () => {
    const run = exampleRun();
    const original = structuredClone(run);
    for (const sample of run.samples) {
      for (const vehicle of sample.vehicles) Object.freeze(vehicle);
      Object.freeze(sample.vehicles);
      Object.freeze(sample);
    }
    Object.freeze(run.samples);
    interpolateVehicles(run, seconds(0.3));
    buildTracePaths(run);
    expect(run).toEqual(original);
  });

  it('keeps actual checked trajectories inside the plot and starts new subpaths on every displayed lap crossing', () => {
    const comparison = simulateComparison();
    if (comparison.kind !== 'success') throw new Error('Baseline comparison must produce checked evidence.');
    for (const run of [comparison.value.lowerResponse, comparison.value.higherResponse]) {
      const original = structuredClone(run);
      const paths = buildTracePaths(run);
      const commands = paths.flatMap(path => [...path.d.matchAll(/([ML])([\d.]+),([\d.]+)/g)].map(match => ({
        vehicleIndex: path.vehicleIndex, kind: match[1], x: Number(match[2]), y: Number(match[3]),
      })));
      expect(Math.min(...commands.map(command => command.x))).toBeGreaterThanOrEqual(TRACE.left);
      expect(Math.max(...commands.map(command => command.x))).toBeLessThanOrEqual(TRACE.width - TRACE.right);
      expect(Math.min(...commands.map(command => command.y))).toBeGreaterThanOrEqual(TRACE.top);
      expect(Math.max(...commands.map(command => command.y))).toBeLessThanOrEqual(TRACE.height - TRACE.bottom);
      const starts = new Set(commands.filter(command => command.kind === 'M')
        .map(command => `${command.vehicleIndex}:${command.x.toFixed(2)}`));
      let crossings = 0;
      let previous = run.samples[0];
      // The plot presents a sample every 0.5 simulated seconds.
      for (const sample of run.samples.filter(sample => sample.tick * run.config.step % 0.5 < 1e-9)) {
        if (!previous) throw new Error('Baseline must have an initial sample.');
        sample.vehicles.forEach((vehicle, index) => {
          const old = previous?.vehicles[index];
          if (old && Math.floor(old.position / run.config.circumference) !== Math.floor(vehicle.position / run.config.circumference)) {
            const x = traceX(sample.tick * run.config.step, run.config.duration);
            expect(starts.has(`${index}:${x.toFixed(2)}`)).toBe(true);
            crossings += 1;
          }
        });
        previous = sample;
      }
      expect(crossings).toBeGreaterThan(22);
      expect(run).toEqual(original);
    }
  });

  it('maps simulation seconds onto the labeled horizontal axis', () => {
    expect(traceX(0, 600)).toBe(TRACE.left);
    expect(traceX(600, 600)).toBe(TRACE.width - TRACE.right);
    expect(traceX(300, 600)).toBe((TRACE.left + TRACE.width - TRACE.right) / 2);
  });
});
