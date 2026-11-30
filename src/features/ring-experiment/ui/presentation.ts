import type { LessonFailure } from '../lesson/types';
import type { RingRun, RingState, RingVehicle } from '../simulation/types';
import { meters, metersPerSecond } from '../simulation/units';
import type { Seconds } from '../simulation/units';
import { SPEED_COLORS, TRACE, TRACE_SAMPLE_SECONDS } from './config';
import type { TracePath } from './types';

export function speedColor(speed: number, desiredSpeed: number): string {
  const ratio = speed / desiredSpeed;
  return ratio < 0.25 ? SPEED_COLORS.slow : ratio < 0.5 ? SPEED_COLORS.medium : SPEED_COLORS.fast;
}

export function wrapPosition(position: number, circumference: number): number {
  return position % circumference;
}

export function interpolateVehicles(run: RingRun, time: Seconds): readonly RingVehicle[] {
  const cursor = Math.min(time / run.config.step, run.samples.length - 1);
  const index = Math.floor(cursor);
  const before = run.samples[index];
  const after = run.samples[index + 1] ?? before;
  if (!before || !after) throw new RangeError('Checked run must contain samples.');
  const fraction = cursor - index;
  return before.vehicles.map((vehicle, vehicleIndex) => {
    const next = after.vehicles[vehicleIndex];
    if (!next) throw new RangeError('Checked samples must retain vehicle identities.');
    const distance = next.position - vehicle.position;
    return {
      position: meters(wrapPosition(vehicle.position + distance * fraction, run.config.circumference)),
      speed: metersPerSecond(vehicle.speed + (next.speed - vehicle.speed) * fraction),
    };
  });
}

export function traceX(time: number, duration: number): number {
  return TRACE.left + time / duration * (TRACE.width - TRACE.left - TRACE.right);
}

// Display cadence changes only the plot, never the stored evidence.
// A wrap starts a new subpath instead of drawing a fictitious road crossing.
export function buildTracePaths(run: RingRun): readonly TracePath[] {
  const duration = (run.samples.at(-1)?.tick ?? 0) * run.config.step;
  const stride = Math.max(1, Math.round(TRACE_SAMPLE_SECONDS / run.config.step));
  const samples = run.samples.filter((_, index) => index % stride === 0 || index === run.samples.length - 1);
  const paths: TracePath[] = [];
  for (let vehicleIndex = 0; vehicleIndex < run.config.vehicleCount; vehicleIndex += 1) {
    let previous: RingState | undefined;
    let color = '';
    let d = '';
    for (const sample of samples) {
      const vehicle = sample.vehicles[vehicleIndex];
      if (!vehicle) throw new RangeError('Checked sample must retain vehicle identities.');
      const nextColor = speedColor(vehicle.speed, run.config.desiredSpeed);
      const x = traceX(sample.tick * run.config.step, duration).toFixed(2);
      const y = (TRACE.top + (1 - wrapPosition(vehicle.position, run.config.circumference) / run.config.circumference)
        * (TRACE.height - TRACE.top - TRACE.bottom)).toFixed(2);
      const oldVehicle = previous?.vehicles[vehicleIndex];
      const wrapped = oldVehicle !== undefined
        && Math.floor(vehicle.position / run.config.circumference) !== Math.floor(oldVehicle.position / run.config.circumference);
      if (nextColor !== color) {
        if (d) paths.push({ vehicleIndex, color, d });
        const oldX = previous ? traceX(previous.tick * run.config.step, duration).toFixed(2) : x;
        const oldY = oldVehicle ? (TRACE.top + (1 - wrapPosition(oldVehicle.position, run.config.circumference) / run.config.circumference)
          * (TRACE.height - TRACE.top - TRACE.bottom)).toFixed(2) : y;
        d = oldVehicle && !wrapped ? `M${oldX},${oldY} L${x},${y}` : `M${x},${y}`;
        color = nextColor;
      } else {
        d += ` ${wrapped ? 'M' : 'L'}${x},${y}`;
      }
      previous = sample;
    }
    if (d) paths.push({ vehicleIndex, color, d });
  }
  return paths;
}

export function describeFailure(failure: LessonFailure): string {
  if (failure.kind === 'transfer-failure') return 'The new case could not produce valid evidence. Reset to try again.';
  if (failure.kind === 'unexpected-comparison') {
    return 'The computed evidence did not reproduce the checked growth and damping comparison. No conclusion is shown. Reset to try again.';
  }
  const response = failure.response === 'lowerResponse' ? 'A' : 'B';
  return `Response ${response} could not produce valid evidence (${failure.cause.kind.replaceAll('-', ' ')}). No conclusion is shown. Reset to try again.`;
}
