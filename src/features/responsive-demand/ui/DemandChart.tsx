import { motion } from 'motion/react';
import { useId } from 'react';
import type { DemandResponseProjection } from '../lesson/types';
import { ROAD_PROVISION_TRIPS_PER_HOUR, TRAVEL_COST } from '../model/config';
import { DEMAND_EVIDENCE, travelMinutes, willingTripsPerHour, ZERO_DEMAND_MINUTES } from '../model/model';
import type { DemandPoint } from '../model/types';
import { tripCount } from './content';

const { original, fixed, responsive } = DEMAND_EVIDENCE;
const maxFlow = ROAD_PROVISION_TRIPS_PER_HOUR.improved;
const freeMinutes = TRAVEL_COST.freeFlowMinutes;
const x = (flow: number) => 58 + 482 * flow / maxFlow;
const y = (minutes: number) => 240 - 210 * minutes / (ZERO_DEMAND_MINUTES + 2);
const coordinates = (point: DemandPoint) => `${x(point.tripsPerHour)} ${y(point.minutes)}`;

const originalRoadEnd = travelMinutes({ provision: 'original', tripsPerHour: maxFlow });
const improvedRoadEnd = travelMinutes({ provision: 'improved', tripsPerHour: maxFlow });
const demandLine = `M${x(willingTripsPerHour(ZERO_DEMAND_MINUTES))} ${y(ZERO_DEMAND_MINUTES)} L${x(willingTripsPerHour(freeMinutes))} ${y(freeMinutes)}`;

type DemandChartProps = { animate: boolean } & (
  | { kind: 'improvement'; selected: 'original' | 'fixed' }
  | { kind: 'response'; response: DemandResponseProjection }
);

export function DemandChart(props: DemandChartProps) {
  const title = useId();
  const showDemand = props.kind === 'response';
  const showImproved = showDemand || props.selected === 'fixed';
  const showResponsive = showDemand && props.response.kind === 'compared';
  const selected = showDemand ? props.response.selected : props.selected;
  const visiblePoints = [
    { name: 'Original', point: original, active: selected === 'original', shown: true, rightLabel: false },
    { name: 'Trips fixed', point: fixed, active: selected === 'fixed', shown: showImproved, rightLabel: false },
    { name: 'Demand responds', point: responsive, active: selected === 'responsive', shown: showResponsive, rightLabel: true },
  ].filter(({ shown }) => shown);

  return (
    <figure className="demand-chart">
      <svg viewBox="0 0 590 294" role="img" aria-labelledby={title}>
        <title id={title}>
          {`Trip time in minutes by trips per hour. ${visiblePoints
            .map(({ name, point }) => `${name}: ${tripCount.format(point.tripsPerHour)} trips per hour at ${point.minutes.toFixed(2)} minutes`).join('. ')}.`}
        </title>
        <g aria-hidden="true">
          {[0, 10, 20, 30].map(minutes => (
            <g key={minutes}>
              <path className="demand-gridline" d={`M58 ${y(minutes)}H540`} />
              <text className="demand-tick demand-tick-y" x="47" y={y(minutes) + 5}>{minutes}</text>
            </g>
          ))}
          <path className="demand-axis" d="M58 24V240H540" />
          {[0, maxFlow / 2, maxFlow].map(flow => (
            <text className="demand-tick" key={flow} x={x(flow)} y="260">{tripCount.format(flow)}</text>
          ))}
          <text className="demand-axis-title" x="58" y="19">Minutes</text>
          <text className="demand-axis-title demand-x-title" x="540" y="287">Trips per hour</text>
          <path className={showImproved ? 'demand-road-original' : 'demand-road-improved'}
            d={`M${x(0)} ${y(freeMinutes)} L${x(maxFlow)} ${y(originalRoadEnd)}`} />
          <text className="demand-curve-label demand-curve-end" x="540" y={y(originalRoadEnd) - 10}>Original road</text>
          {showImproved ? (
            <>
              <path className="demand-road-improved" d={`M${x(0)} ${y(freeMinutes)} L${x(maxFlow)} ${y(improvedRoadEnd)}`} />
              <text className="demand-curve-label demand-curve-end" x="540" y={y(improvedRoadEnd) - 10}>Improved road</text>
            </>
          ) : null}
          {showDemand ? (
            <>
              <path className="demand-curve" d={demandLine} />
              <text className="demand-curve-label" x="99" y={y(25) + 5}>Demand</text>
            </>
          ) : null}
          {visiblePoints.map(({ name, point, active, rightLabel }) => (
            <motion.g key={name} initial={props.animate ? { opacity: 0 } : false} animate={{ opacity: 1 }}>
              <path className="demand-guide" d={`M${coordinates(point)}V240`} />
              {active ? <circle className="demand-point-ring" cx={x(point.tripsPerHour)} cy={y(point.minutes)} r="10" /> : null}
              <circle className="demand-point" cx={x(point.tripsPerHour)} cy={y(point.minutes)} r="5.5" />
              <text className="demand-point-label" textAnchor={rightLabel ? 'start' : 'end'}
                x={x(point.tripsPerHour) + (rightLabel ? 14 : -14)} y={y(point.minutes) + 6}>{name}</text>
            </motion.g>
          ))}
        </g>
      </svg>
      <figcaption>
        {showDemand ? 'The dashed curve shows how many trips people would make at each travel time.'
          : 'Each road curve shows how travel time rises as more people use it.'}
      </figcaption>
    </figure>
  );
}
