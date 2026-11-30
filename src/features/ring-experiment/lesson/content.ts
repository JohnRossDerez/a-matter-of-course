import type { PredictionChoice } from './types';

export const PREDICTION_QUESTION =
  'After the slowed car resumes following, what will happen to the disturbance?';

export const PREDICTION_CONTENT = {
  fades: {
    label: 'The disturbance fades',
    feedback: 'It faded in one configuration, but grew in the other. Removing the initial slowdown did not guarantee recovery.',
  },
  grows: {
    label: 'The disturbance grows',
    feedback: 'It grew in one configuration, but faded in the other. A brief slowdown does not always produce a lasting jam.',
  },
  'depends-or-unsure': {
    label: 'It depends, or I am unsure',
    feedback: 'The two configurations produced different outcomes. Here, changing the following-response parameter changed whether the disturbance grew or faded.',
  },
} as const satisfies Record<PredictionChoice, Readonly<{ label: string; feedback: string }>>;
