import type { DemandPrediction, DemandTransferAnswer } from '../lesson/types';
import { DEMAND_EVIDENCE } from '../model/model';

export const tripCount = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
export const tripMinutes = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

const { original, fixed, responsive } = DEMAND_EVIDENCE;

export const improvementIntro = (
  <p className="lead">
    On the shortcut network, drivers could change routes while the number of trips stayed the same.
    This time, improve the road and start by keeping the same {tripCount.format(original.tripsPerHour)} trips per hour.
  </p>
);

export const responseIntro = (
  <p>
    At {fixed.minutes} minutes, some people who would have skipped a {original.minutes}-minute trip may decide to travel.
    Those extra trips add traffic, which can bring the travel time back up.
  </p>
);

export const predictionQuestion = 'Once people can reconsider whether to travel, where will the new trip time settle?';
export const predictionChoices = [
  { value: 'at-most-fixed', label: `At ${fixed.minutes} minutes or less` },
  { value: 'between-comparisons', label: `Between ${fixed.minutes} and ${original.minutes} minutes` },
  { value: 'at-least-original', label: `At ${original.minutes} minutes or more` },
] satisfies readonly { value: DemandPrediction; label: string }[];

export const predictionFeedback = {
  'at-most-fixed': `The ${fixed.minutes}-minute trip attracts more travelers. As more people use the improved road, travel time rises above ${fixed.minutes} minutes.`,
  'between-comparisons': 'The trip settles between the two times. The extra trips use up part of the time saving.',
  'at-least-original': `Some of the time saving remains. The new balance is still below the original ${original.minutes} minutes.`,
} satisfies Record<DemandPrediction, string>;

export const responseExplanation = (
  <p>
    At about {tripCount.format(responsive.tripsPerHour)} trips per hour and {tripMinutes.format(responsive.minutes)} minutes,
    the number of trips people choose to make matches the traffic on the improved road. That intersection is the new equilibrium.
    The increase in trips is an example of <strong>induced travel</strong>.
  </p>
);

export const demandNotes = (
  <details className="demand-notes">
    <summary>What goes into the cost of a trip?</summary>
    <p>
      Time, money, and other burdens can all affect whether someone travels. Together they make up the trip’s generalized cost.
      Here, the demand curve uses time alone. Each point shows the outcome of a different set of assumptions.
    </p>
    <p>
      More trips can mean access to places people value. The average travel time measures one part of that change.
    </p>
    <p>
      For an example based on observed traffic, see{' '}
      <a href="https://www.aeaweb.org/articles?id=10.1257/aer.101.6.2616" target="_blank" rel="noopener">
        Duranton and Turner’s study of road provision in U.S. cities
      </a>.
      The curves here use values chosen for this lesson.
    </p>
  </details>
);

export const transferQuestion = (
  `Suppose some drivers switch onto the improved road from another route, while total trips across both roads stay at ${tripCount.format(fixed.tripsPerHour)} per hour. Which case adds trips to the network?`
);

export const transferChoices = [
  { value: 'route-switching', label: 'The route-switching case' },
  { value: 'more-network-trips', label: `The rise to about ${tripCount.format(responsive.tripsPerHour)} trips per hour` },
  { value: 'both', label: 'Both cases' },
] satisfies readonly { value: DemandTransferAnswer; label: string }[];

export const transferFeedback = {
  'route-switching': `Drivers changed routes, so the network total stayed at ${tripCount.format(fixed.tripsPerHour)} trips per hour. Only the responsive comparison increased that total.`,
  'more-network-trips': 'Count trips across the whole network. The responsive comparison adds trips. Switching routes moves existing trips between roads.',
  both: 'Traffic on the improved road can rise in both cases. Only the responsive comparison raises the count across the whole network.',
} satisfies Record<DemandTransferAnswer, string>;

export const passengerBridge = <p>Those counts tell us how many vehicles travel. How many people are inside them?</p>;
