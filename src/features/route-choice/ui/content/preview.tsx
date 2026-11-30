import { PREVIEW_ROUTES } from '../../model/config';
import { minimumTimeSplit, routeSplit } from '../../model/model';
import { routeNumber } from '../format';

const bestSplit = minimumTimeSplit(PREVIEW_ROUTES);

export const flowCaption = 'A thicker blue line shows more trips per hour.';
export const startingSplit = routeSplit(PREVIEW_ROUTES, 0);

export const oneRoadIntro = (
  <p className="lead">
    Take the same road to the same destination. Change how many trips use it and see how long the drive takes.
  </p>
);

export const roadRule = (
  <p className="note">
    In this model, every {PREVIEW_ROUTES.costs.tripsPerHourPerMinuteOnA} additional trips per hour
    add one minute to Route A.
  </p>
);

export const groupIntro = (
  <p className="lead">
    Keep the total number of trips fixed. Move some of them to Route B and watch what happens to
    the travelers who stay on Route A.
  </p>
);

export const groupTakeaway = (
  <p>
    Travelers who move to B take the same time as before. The travelers who stay on A get a shorter trip.
    That shared saving lowers the average. At the new split, a traveler on B would still prefer the quicker Route A.
  </p>
);

export const groupWorkedExample = (
  <p>
    At the best split, {routeNumber.format(bestSplit.tripsPerHourOnA)} trips per hour use A and
    {' '}{routeNumber.format(bestSplit.tripsPerHourOnB)} use B. Trips take {bestSplit.minutesOnA} minutes on A and
    {' '}{bestSplit.minutesOnB} on B, for an average of {bestSplit.meanMinutes} minutes.
  </p>
);

export const travelerIntro = (
  <p className="lead">
    All {routeNumber.format(startingSplit.tripsPerHourOnA)} trips per hour use Route A.
    There’s another road to the same destination. Route B takes {startingSplit.minutesOnB} minutes at any traffic level.
  </p>
);

export const travelerFeedback = (
  <p>
    Both routes take {startingSplit.minutesOnA} minutes. In this model, one traveler is too small a share of
    the traffic to change either road’s travel time.
  </p>
);

export const routeTerms = (
  <details className="route-terms">
    <summary>How traffic researchers describe the two outcomes</summary>
    <p>
      When nobody can save time by switching alone, the split is a Wardrop user equilibrium.
      The system optimum is the split with the lowest total travel time.
      A traveler weighs their own trip time, while their choice can also delay others on the road.
      That added delay is a congestion externality.
    </p>
  </details>
);
