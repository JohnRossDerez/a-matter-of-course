import { TRANSFER_DISTURBANCE, TRANSFER_TIMES } from '../../lesson/transfer-config';
import type { TransferDraft } from '../../lesson/transfer-types';
import type { Seconds } from '../../simulation/units';

export const openRoadHandoff = (
  <p>
    Cars moved forward through the slowdown, but every car stayed on the ring.
    Let’s try a road where cars can come and go. How can a queue farther down the road slow traffic at a green light?
  </p>
);

// Keep the authored word form while deriving the interval from the recorded moments.
const interval = TRANSFER_TIMES[1] - TRANSFER_TIMES[0];
const intervalLabel = interval === 10 ? 'ten' : String(interval);

export const TRANSFER_SUBJECTS = [
  { key: 'car', question: 'Which way did the blue car move?' },
  { key: 'region', question: 'Which way did the slow region move?' },
] as const satisfies readonly { key: keyof TransferDraft; question: string }[];

export const TRANSFER_COPY = {
  heading: 'Does the slow region move with the cars?',
  completedHeading: 'Cars pass through a moving slowdown',
  introduction: `For this run, we start Car 0 at a speed ${TRANSFER_DISTURBANCE.amount} m/s below the other cars. `
    + `The images show the same road ${intervalLabel} seconds apart, `
    + "so you can compare the car's movement with the location of the slow region.",
  moments: {
    label: (time: Seconds) => `Held-out run at ${time} seconds`,
    subtitle: 'Same fixed road',
    caption: ' Blue is Car 0. Amber marks the slow region.',
    evidence: (slowBelow: number) =>
      'The 0 m mark stays on the right in both images. Cars travel counterclockwise. '
      + `The amber arc spans the cars below ${slowBelow} m/s along the shortest road arc. `
      + 'The amber dot marks the center of those cars around the ring. '
      + 'Compare that center with the fixed road mark.',
    prerequisite: 'The new run opens after the explanation. '
      + 'Its two moments will use the same road orientation and a fixed 0 m mark, '
      + 'so you can compare locations directly.',
  },
  assessment: {
    saved: 'Both judgments are saved. You can return to the evidence, or start over.',
    prerequisite: 'Choose Try a new case in the explanation to open this activity.',
    choose: 'Choose a direction for each. Changing either choice clears the previous assessment.',
    submit: 'Check both directions',
    heading: 'Two things to follow',
    car: 'The car. ',
    region: 'The slow region. ',
    retry: 'Try again',
  },
  complete: 'Chapter complete. ',
  revisit: 'Revisit the explanation',
  reset: 'Start over',
} as const;

export const transferPrompt = (
  <p className="transfer-prompt">
    Can a jam travel backward while the cars move forward?
    Compare where the blue car and the amber slow region go between the two snapshots.
  </p>
);

export const transferTakeaway = (
  <>
    A slowdown can persist as different cars pass through it. Following responses can grow or damp
    a disturbance, even on a road with no obstruction. This model gives us a mechanism to investigate.
    Explaining a real road takes evidence about that road.
  </>
);
