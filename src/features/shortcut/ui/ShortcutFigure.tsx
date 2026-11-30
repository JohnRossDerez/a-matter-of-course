import { useId } from 'react';
import type { ShortcutComparison } from '../model/types';
import { networkRule } from './content';

export function ShortcutFigure({ comparison }: { comparison: ShortcutComparison }) {
  const title = useId();
  const { eachCongestibleLink, eachFixedLink, shortcutRoute, totalTripsPerHour } = comparison;
  const busyWidth = 2 + 14 * eachCongestibleLink.tripsPerHour / totalTripsPerHour;
  const fixedWidth = 2 + 14 * eachFixedLink.tripsPerHour / totalTripsPerHour;
  const shortcutWidth = 2 + 14 * (shortcutRoute?.tripsPerHour ?? 0) / totalTripsPerHour;

  return (
    <figure className="shortcut-figure">
      <svg viewBox="0 0 540 246" role="img" aria-labelledby={title}>
        <title id={title}>
          {`Four-junction network. Shortcut ${shortcutRoute ? 'open' : 'closed'}. Each blue segment takes ${eachCongestibleLink.minutes} minutes. Each gray segment takes ${eachFixedLink.minutes} minutes.`}
        </title>
        <path className="shortcut-track" d="M65 132L270 44 475 132 270 220Z" />
        <path className="shortcut-busy-link" strokeWidth={busyWidth} d="M65 132L270 44 M270 220L475 132" />
        <path className="shortcut-fixed-link" strokeWidth={fixedWidth} d="M270 44L475 132 M65 132L270 220" />
        <path className={shortcutRoute ? 'shortcut-connector' : 'shortcut-proposed'}
          strokeWidth={shortcutRoute ? shortcutWidth : 2} d="M270 56V191" />
        <path className="shortcut-arrow" d={shortcutRoute ? 'M257 190H283L270 210Z' : 'M264 192L270 202L276 192'} />
        <g className="shortcut-junctions">
          <circle cx="65" cy="132" r="8" />
          <circle cx="270" cy="44" r="8" />
          <circle cx="270" cy="220" r="8" />
          <circle cx="475" cy="132" r="8" />
        </g>
        <g className="shortcut-labels">
          <text x="48" y="164">Start</text>
          <text x="492" y="164">End</text>
          <text x="154" y="70">{eachCongestibleLink.minutes} min</text>
          <text x="386" y="70">{eachFixedLink.minutes} min</text>
          <text x="154" y="212">{eachFixedLink.minutes} min</text>
          <text x="386" y="212">{eachCongestibleLink.minutes} min</text>
          <text className="shortcut-connector-label" x="285" y="138">{shortcutRoute ? 'Open' : 'Closed'}</text>
        </g>
      </svg>
      {networkRule}
    </figure>
  );
}
