import { motion } from 'motion/react';
import { useId } from 'react';
import type { Observation } from '../lesson/experiment';
import { CELL_STORAGE, STEP_CAPACITY } from '../simulation/config';
import { amount } from './format';

const LEFT = 102;
const RIGHT = 474;

export function RoadFigure({ observation, animate }: { observation: Observation; animate: boolean }) {
  const arrow = useId();
  const { snapshot, flow } = observation.step;
  const cellWidth = (RIGHT - LEFT) / snapshot.occupancy.length;
  const join = LEFT + observation.approachCells * cellWidth;
  const crossings = [flow.entered, ...flow.betweenCells, flow.departed];

  return (
    <figure className="spillback-road">
      <svg viewBox="0 0 580 145" role="img"
        aria-label={`Traffic moves right through a green signal. ${amount(snapshot.waitingOutside)} waiting outside. Road section counts ${snapshot.occupancy.map(amount).join(', ')}. Far exit ${observation.exit}.`}>
        <defs>
          <marker id={arrow} viewBox="0 0 8 8" markerWidth="6" markerHeight="6" refX="7" refY="4" orient="auto">
            <path d="M0 0 8 4 0 8Z" fill="currentColor" />
          </marker>
        </defs>
        <rect x={LEFT} y="38" width={RIGHT - LEFT} height="67" rx="4" fill="#e6edf4" />
        {snapshot.occupancy.map((count, index) => {
          const left = LEFT + index * cellWidth;
          return (
            <g key={index}>
              <rect x={left + 1} y="40" width={cellWidth - 2} height="63"
                fill="#6599c6" opacity={count / CELL_STORAGE} />
              <text x={left + cellWidth / 2} y="92">{amount(count)}</text>
            </g>
          );
        })}
        <path d={`M${LEFT} 38H${RIGHT} M${LEFT} 105H${RIGHT}`} stroke="currentColor" />
        <path d={`M${join} 33v77`} stroke="#136746" strokeWidth="2" strokeDasharray="4 4" />
        <circle cx={join - 45} cy="124" r="5" fill="#136746" />
        <text x={join + 8} y="130" fill="#136746">Green light</text>
        <text x={(join + LEFT) / 2} y="24">Approach</text>
        <text x={(join + RIGHT) / 2} y="24">Road beyond the light</text>
        <text x="42" y="24">Outside</text>
        <text x="42" y="67">{amount(snapshot.waitingOutside)}</text>
        <text x="42" y="89">waiting</text>
        <text x="530" y="24">Far exit</text>
        <text x="530" y="89">{observation.exit === 'open' ? 'Open' : 'Closed'}</text>
        {crossings.map((flowAmount, index) => {
          const boundary = LEFT + index * cellWidth;
          if (flowAmount <= 0) {
            return <path key={index} d={`M${boundary} 51v19`} stroke="#a46713" strokeWidth="3" />;
          }
          const path = `M${boundary - 13} 60h26`;
          return (
            <g key={index}>
              <path d={path} stroke="currentColor" strokeWidth={1 + 1.7 * flowAmount / STEP_CAPACITY}
                markerEnd={`url(#${arrow})`} />
              {animate ? (
                <motion.circle cx={boundary} cy={60} r={2 + 2 * flowAmount / STEP_CAPACITY} fill="#175eb8"
                  initial={{ x: -13 }} animate={{ x: 13 }} transition={{ duration: 0.65 }} />
              ) : null}
            </g>
          );
        })}
      </svg>
      <figcaption>Traffic moves right. Dark sections hold more traffic. The numbers show how much traffic each section holds.</figcaption>
    </figure>
  );
}
