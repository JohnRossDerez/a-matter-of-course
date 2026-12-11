import type { ShortcutPrediction, ShortcutTransferAnswer } from '../lesson/types';
import { SHORTCUT_EVIDENCE } from '../lesson/lesson';
import { SHORTCUT_LINK_COSTS } from '../model/config';

export const tripNumber = new Intl.NumberFormat('en-US');
const { highDemand, lowDemand } = SHORTCUT_EVIDENCE;
const startingMinutes = highDemand.closed.meanMinutes;

export const predictionQuestion = 'If the shortcut opens and drivers choose the fastest route available to them, what will happen to the average trip time once nobody can save time by switching alone?';

export const predictionChoices = [
  { value: 'faster', label: `It will fall below ${startingMinutes} minutes.` },
  { value: 'same', label: `It will stay at ${startingMinutes} minutes.` },
  { value: 'slower', label: `It will rise above ${startingMinutes} minutes.` },
] satisfies readonly { value: ShortcutPrediction; label: string }[];

export const transferQuestion = 'Which claim fits both comparisons?';

export const transferChoices = [
  { value: 'always-faster', label: 'Opening the shortcut makes trips faster at either traffic level.' },
  { value: 'always-slower', label: 'Opening the shortcut makes trips slower at either traffic level.' },
  { value: 'depends-on-demand', label: 'The same shortcut can make trips faster or slower depending on how much traffic uses the network.' },
] satisfies readonly { value: ShortcutTransferAnswer; label: string }[];

export const predictionFeedback = {
  faster: 'The first driver can save time. Once everyone takes the shortcut, both of its busiest segments slow down.',
  same: 'The original split still works when the shortcut opens. Drivers on either outside route can save time by leaving that split.',
  slower: 'The average rises. Drivers who take the shortcut add traffic to both segments whose travel times grow with flow.',
} satisfies Record<ShortcutPrediction, string>;

export const transferFeedback = {
  'always-faster': `At ${tripNumber.format(highDemand.closed.totalTripsPerHour)} trips per hour, the shortcut raises travel time from ${highDemand.closed.meanMinutes} to ${highDemand.open.meanMinutes} minutes.`,
  'always-slower': `At ${tripNumber.format(lowDemand.closed.totalTripsPerHour)} trips per hour, the shortcut lowers travel time from ${lowDemand.closed.meanMinutes} to ${lowDemand.open.meanMinutes} minutes.`,
  'depends-on-demand': 'Both comparisons fit. With fewer trips, the two segments shared by the shortcut carry less traffic and stay quick.',
} satisfies Record<ShortcutTransferAnswer, string>;

const minutesOnConnector: number = SHORTCUT_LINK_COSTS.minutesOnConnector;

export const networkRule = (
  <figcaption>
    Each blue segment takes one more minute per {SHORTCUT_LINK_COSTS.tripsPerHourPerMinuteOnCongestibleLink} trips per hour.
    Each gray segment takes {SHORTCUT_LINK_COSTS.minutesOnFixedLink} minutes.
    The one-way connector adds {minutesOnConnector === 0 ? 'zero' : minutesOnConnector}{' '}
    {minutesOnConnector === 1 ? 'minute' : 'minutes'} in this model.
  </figcaption>
);

export const predictionIntro = (
  <p className="lead">
    At {tripNumber.format(highDemand.closed.totalTripsPerHour)} trips per hour, the two outside routes carry
    {' '}{tripNumber.format(highDemand.closed.eachOutsideRoute.tripsPerHour)} trips each and both take {startingMinutes} minutes.
    A one-way shortcut would let drivers join the two blue segments into a third route.
  </p>
);

export const transferIntro = <p>The same roads carry fewer trips. Compare what happens when the shortcut opens at each traffic level.</p>;

export const experimentIntro = (
  <p>Open the shortcut and try moving some trips onto it. The rest divide evenly between the two outside routes.</p>
);

export const paradoxExplanation = (
  <p>
    The original split is still available when the shortcut opens. The new option gives drivers a reason to leave it.
    When that change in route choices makes trips slower, it’s called <strong>Braess’s paradox</strong>.
  </p>
);

export const researchNote = (
  <details className="shortcut-source">
    <summary>A Philippine research connection</summary>
    <p>
      Dailisan, Balingit, and Lim used a synthetic road network to explore how changes to routes can affect public transport passengers.
      {' '}<a href="https://proceedings.spp-online.org/article/view/SPP-2021-3C-03" target="_blank" rel="noopener">Read the study</a>.
    </p>
  </details>
);

export const demandBridge = (
  <p>In each comparison, the number of trips stayed fixed. What happens when a faster journey changes how many people choose to travel?</p>
);
