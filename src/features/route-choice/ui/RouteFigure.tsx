import type { RouteSplit } from '../model/types';
import { flowCaption } from './content/preview';
import { routeNumber } from './format';

const straightRoad = 'M72 56H381';
const roadA = 'M72 75C105 75 112 43 147 43H306C341 43 348 75 381 75';
const roadB = 'M72 75C105 75 112 107 147 107H306C341 107 348 75 381 75';

export function RouteFigure({ flowOnA, flowOnB, demand }: {
  flowOnA: number;
  flowOnB?: number;
  demand: number;
}) {
  const twoRoads = flowOnB !== undefined;
  const junctionY = twoRoads ? 75 : 56;

  return (
    <figure className="route-figure">
      <svg viewBox={twoRoads ? '0 0 480 155' : '0 0 480 96'} aria-hidden="true">
        <path className="route-track" d={twoRoads ? roadA : straightRoad} />
        {twoRoads ? <path className="route-track" d={roadB} /> : null}
        <path className="route-flow" d={twoRoads ? roadA : straightRoad}
          strokeWidth={16 * flowOnA / demand} />
        {twoRoads ? (
          <path className="route-flow" d={roadB} strokeWidth={16 * flowOnB / demand} />
        ) : null}
        <circle cx="72" cy={junctionY} r="5" />
        <circle cx="381" cy={junctionY} r="5" />
        <text x="226" y={twoRoads ? 24 : 34}>Route A</text>
        {twoRoads ? <text x="226" y="142">Route B</text> : null}
        <text className="route-endpoint" x="30" y={junctionY + 5}>Start</text>
        <text className="route-endpoint" x="434" y={junctionY + 5}>Destination</text>
      </svg>
      <figcaption>{flowCaption}</figcaption>
    </figure>
  );
}

export function SplitMeasures({ split }: { split: RouteSplit }) {
  return (
    <dl className="route-measures">
      <div>
        <dt>Route A</dt>
        <dd>{routeNumber.format(split.minutesOnA)} min</dd>
        <dd>{routeNumber.format(split.tripsPerHourOnA)} trips/hour</dd>
      </div>
      <div>
        <dt>Route B</dt>
        <dd>{routeNumber.format(split.minutesOnB)} min</dd>
        <dd>{routeNumber.format(split.tripsPerHourOnB)} trips/hour</dd>
      </div>
      <div>
        <dt>All trips</dt>
        <dd>{routeNumber.format(split.meanMinutes)} min</dd>
        <dd>average travel time</dd>
      </div>
    </dl>
  );
}
