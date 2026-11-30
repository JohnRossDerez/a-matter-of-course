import { memo, useId, useMemo } from 'react';
import type { RingRun } from '../simulation/types';
import type { Seconds } from '../simulation/units';
import { SPEED_COLORS, TRACE } from './config';
import { buildTracePaths, traceX } from './presentation';
import type { TracePath } from './types';

const TraceLines = memo(function TraceLines({ paths }: Readonly<{ paths: readonly TracePath[] }>) {
  return paths.map((path, index) => (
    <path key={index} d={path.d} fill="none" stroke={path.color} strokeWidth="0.9" />
  ));
});

export function TraceFigure({ run, time, label }: Readonly<{ run: RingRun; time: Seconds; label: string }>) {
  const id = useId();
  const paths = useMemo(() => buildTracePaths(run), [run]);
  const taggedPaths = useMemo(() => paths.filter(path => path.vehicleIndex === 0), [paths]);
  const duration = (run.samples.at(-1)?.tick ?? 0) * run.config.step;
  const cursorX = traceX(time, duration);
  return (
    <svg className="trace-figure" viewBox={`0 0 ${TRACE.width} ${TRACE.height}`} role="img" aria-labelledby={`${id}-title ${id}-desc`}>
      <title id={`${id}-title`}>{label}: space-time trajectories through {time.toFixed(1)} seconds</title>
      <desc id={`${id}-desc`}>Time runs horizontally in seconds; road position runs vertically in metres.
        Each line follows one car. Gaps occur where a car crosses the ring's zero metre mark.
        The blue line follows Car 0. Warm sections indicate lower speeds. Future trajectories are hidden.</desc>
      <defs>
        <clipPath id={`${id}-reveal`}>
          <rect x={TRACE.left} y={TRACE.top} width={Math.max(0, cursorX - TRACE.left)} height={TRACE.height - TRACE.top - TRACE.bottom} />
        </clipPath>
      </defs>
      <g aria-hidden="true">
        <path d={`M${TRACE.left} ${TRACE.top} V${TRACE.height - TRACE.bottom} H${TRACE.width - TRACE.right}`} fill="none" stroke="#aeb6be" />
        <text x={TRACE.left - 6} y={TRACE.top + 7} textAnchor="end">{run.config.circumference}</text>
        <text x={TRACE.left - 6} y={TRACE.height - TRACE.bottom} textAnchor="end">0</text>
        <text transform="translate(12 100) rotate(-90)" textAnchor="middle">Position (m)</text>
        {[0, duration / 2, duration].map(tick => (
          <text key={tick} x={traceX(tick, duration)} y={TRACE.height - TRACE.bottom + 15} textAnchor="middle">{tick}</text>
        ))}
        <text x={TRACE.width / 2} y={TRACE.height - 6} textAnchor="middle">Simulation time (s)</text>
        <g clipPath={`url(#${id}-reveal)`}>
          <TraceLines paths={paths} />
          {taggedPaths.map((path, index) => <path key={index} d={path.d} fill="none" stroke={SPEED_COLORS.tag} strokeWidth="1.5" />)}
        </g>
        <path d={`M${cursorX} ${TRACE.top} V${TRACE.height - TRACE.bottom}`} stroke="#292d33" strokeDasharray="3 3" />
      </g>
    </svg>
  );
}
