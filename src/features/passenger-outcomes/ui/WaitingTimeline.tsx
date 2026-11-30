import { motion } from 'motion/react';
import { useId } from 'react';
import type { BusSchedule, PassengerArrival } from '../model/types';
import { passengerNumber } from './content';
import { VehicleGlyph } from './VehicleGlyph';

export function WaitingTimeline({ label, schedule, clockMinutes, arrival, showArea, compact, animate }: {
  label: string;
  schedule: BusSchedule;
  clockMinutes: number;
  arrival?: PassengerArrival | undefined;
  showArea?: boolean;
  compact?: boolean;
  animate: boolean;
}) {
  const title = useId();
  const timeline = compact ? 61 : 104;
  const x = (minute: number) => 29 + (minute / clockMinutes) * 359;
  const buses = [0, ...schedule.gaps.map(gap => gap.endsAt)];
  const areaHeight = (minutes: number) => (minutes / clockMinutes) * 78;

  return (
    <figure className="waiting-timeline">
      <figcaption>
        <strong>{label}</strong><br />
        {schedule.busesPerHour} buses/hour · One {schedule.periodMinutes}-minute cycle
      </figcaption>
      <svg viewBox={compact ? '0 0 420 102' : '0 0 420 145'} role="img" aria-labelledby={title}>
        <title id={title}>
          {`${label}. One ${schedule.periodMinutes}-minute cycle. Buses at minutes ${buses.join(', ')}.`}
          {arrival ? ` Passenger arrives at ${passengerNumber.format(arrival.arrivalMinute)} minutes and waits ${passengerNumber.format(arrival.waitMinutes)} minutes.` : ''}
        </title>
        <g aria-hidden="true">
          {showArea ? schedule.gaps.map(gap => (
            <motion.path key={gap.startsAt} className="waiting-area"
              d={`M${x(gap.startsAt)} ${timeline}V${timeline - areaHeight(gap.minutes)}L${x(gap.endsAt)} ${timeline}Z`}
              initial={animate ? { opacity: 0 } : false} animate={{ opacity: 1 }} />
          )) : null}
          <path className="waiting-baseline" d={`M${x(0)} ${timeline}H${x(schedule.periodMinutes)}`} />
          {schedule.gaps.map(gap => (
            <text key={gap.endsAt} className="waiting-gap-label" x={x((gap.startsAt + gap.endsAt) / 2)} y={timeline + 36}>
              {gap.minutes} min
            </text>
          ))}
          {buses.map(minute => (
            <g key={minute}>
              <text x={x(minute)} y={timeline + 18}>{minute}</text>
              <g transform={`translate(${x(minute)} ${timeline - 14}) scale(.8)`} color="#175eb8"><VehicleGlyph vehicle="bus" /></g>
            </g>
          ))}
          {arrival ? (
            <motion.g className="waiting-passenger" key={arrival.arrivalMinute}
              initial={animate ? { opacity: 0 } : false} animate={{ opacity: 1 }}>
              <path d={`M${x(arrival.arrivalMinute)} ${timeline - 42}V${timeline - 1}H${x(arrival.nextBusMinute)}`} />
              <circle cx={x(arrival.arrivalMinute)} cy={timeline - 42} r="4" />
            </motion.g>
          ) : null}
        </g>
      </svg>
    </figure>
  );
}
