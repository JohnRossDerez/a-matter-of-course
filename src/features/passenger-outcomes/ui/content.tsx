import { TRANSFER_TIMETABLES, WAITING_TIMETABLES } from '../lesson/lesson';
import type { WaitChoice } from '../lesson/types';
import { TIMETABLE_LEAD_MINUTES, TRANSFER_GAPS, WAITING_GAPS } from '../model/config';

export const passengerNumber = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

const longGap = WAITING_GAPS.uneven[1];
const longGapShare = longGap / WAITING_TIMETABLES.uneven.periodMinutes;
const passengerArrivals = 100;

export const regularWaitingLabel = `Even ${WAITING_GAPS.regular[0]}-minute gaps`;
export const unevenWaitingLabel = `Alternating ${WAITING_GAPS.uneven[0]}- and ${longGap}-minute gaps`;
export const unevenTransferLabel = `Alternating ${TRANSFER_GAPS.uneven[0]}- and ${TRANSFER_GAPS.uneven[1]}-minute gaps`;
export const regularTransferLabel = `A bus every ${TRANSFER_GAPS.regular[0]} minutes`;

export const crossingIntro = (
  <p className="lead">A vehicle count tells us how much traffic passes a point. A count of the people inside tells us how many travelers that traffic carries.</p>
);

export const waitingIntro = (
  <p>
    Both timetables run {WAITING_TIMETABLES.regular.busesPerHour} buses per hour. Imagine arriving at a random time,
    without checking the timetable. You can board the next bus.
  </p>
);

export const waitingQuestion = 'If you arrive at a random time, which timetable gives you the shorter average wait?';
export const waitingChoices = [
  { value: 'regular', label: regularWaitingLabel },
  { value: 'uneven', label: unevenWaitingLabel },
  { value: 'same', label: 'The average wait is the same' },
] satisfies readonly { value: WaitChoice; label: string }[];

export const waitingFeedback = {
  regular: 'Even spacing gives the shorter average wait.',
  uneven: 'The short gap helps a few passengers. The longer gap lasts most of the cycle, so more passengers arrive during it.',
  same: 'The timetables run the same number of buses per hour. The long gap in the uneven timetable raises the average wait.',
} satisfies Record<WaitChoice, string>;

export const waitingAreaExplanation = (
  <p>
    The {longGap}-minute gap takes up <strong>{passengerNumber.format(100 * longGapShare)}% of the clock</strong>.
    A random arrival is just as likely in any one minute, so most passengers land in that gap.
    The height of each shaded area shows how long someone arriving at that moment would wait.
  </p>
);

export const meanWaitExplanation = (
  <>
    <p>
      The exact average wait is <strong>{passengerNumber.format(WAITING_TIMETABLES.regular.expectedWaitMinutes)} minutes</strong> with even gaps and{' '}
      <strong>{passengerNumber.format(WAITING_TIMETABLES.uneven.expectedWaitMinutes)} minutes</strong> with uneven gaps.
      For {passengerArrivals} random arrivals, that is{' '}
      {passengerNumber.format(passengerArrivals * WAITING_TIMETABLES.regular.expectedWaitMinutes)} versus{' '}
      {passengerNumber.format(passengerArrivals * WAITING_TIMETABLES.uneven.expectedWaitMinutes)} expected person-minutes of waiting.
    </p>
    <details className="passenger-notes">
      <summary>How the areas give the average</summary>
      <p>
        The area under the wait curve is measured in minutes squared. Add the areas and divide by the cycle length in minutes.
        For a gap of length <var>h</var>, its triangular area is <var>h</var>² / 2.
      </p>
    </details>
  </>
);

export const transferIntro = <p>Now the timetables differ in frequency as well as spacing.</p>;

export const transferQuestion = 'For random arrivals, which timetable gives the shorter average wait?';
export const transferChoices = [
  { value: 'uneven', label: unevenTransferLabel },
  { value: 'regular', label: regularTransferLabel },
  { value: 'same', label: 'The average wait is the same' },
] satisfies readonly { value: WaitChoice; label: string }[];

export const transferFeedback = {
  regular: 'The six-minute service wins for a randomly arriving passenger. Its gaps are more even.',
  uneven: 'The eight-minute gap takes up most of the clock. The average is shorter when buses arrive every six minutes.',
  same: 'Spacing breaks the tie. The six-minute service has the shorter average wait for random arrivals.',
} satisfies Record<WaitChoice, string>;

export const randomTransferResult = (
  <p>
    For random arrivals, the average wait with alternating gaps is <strong>{TRANSFER_TIMETABLES.uneven.expectedWaitMinutes.toFixed(1)} minutes</strong>,
    compared with <strong>{TRANSFER_TIMETABLES.regular.expectedWaitMinutes.toFixed(1)} minutes</strong> with a bus every six minutes.
  </p>
);

export const timetableExplanation = (
  <p>Now the passenger reaches the stop <strong>{TIMETABLE_LEAD_MINUTES * 60} seconds before their chosen bus</strong>. They wait that long on either timetable.</p>
);

export const synthesisTransition = <p>Waiting is one part of the trip. A street change can affect the rest of the journey too.</p>;
