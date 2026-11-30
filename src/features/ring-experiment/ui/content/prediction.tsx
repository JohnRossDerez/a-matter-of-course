import { COMPARISON_DISTURBANCE, RING_PRESETS } from '../../simulation/config';

export const predictionTitle = (
  <h1 id="prediction-title" tabIndex={-1}>How does a traffic jam form on a clear road?</h1>
);

export const predictionIntroduction = (
  <div className="prose">
    <p className="lead">
      When a queue clears, you may find no crash or roadworks to explain why
      it formed. Let's look at how traffic can slow down through the way drivers respond to one another.
    </p>
    <p>
      With no junctions or overtaking, each of these {RING_PRESETS.lowerResponse.vehicleCount} cars
      adjusts its speed using the gap ahead and how quickly it is closing.
      We'll start Car 0 a little slower and watch what happens.
    </p>
  </div>
);

export const PREDICTION_COPY = {
  preview: {
    label: `A clear circular road, with Car 0 starting ${COMPARISON_DISTURBANCE.amount} `
      + 'metres per second slower',
    center: 'An unobstructed road',
    subtitle: `${RING_PRESETS.lowerResponse.vehicleCount} cars following one another`,
    unavailable: 'The initial ring preview is unavailable.',
    caption: `The road is ${RING_PRESETS.lowerResponse.circumference} metres long, `
      + 'and the blue outline identifies Car 0 at every speed.',
  },
  reflection: {
    summary: 'Add a thought to return to later',
    label: 'Optional, ungraded. Your note will appear beside the results.',
  },
  saved: "Prediction saved. Let's put it to the test.",
  choose: 'Choose what you expect. Then we will compare two following responses.',
  retained: 'Your prediction is saved with this run.',
  run: 'Run the experiment',
  resume: 'Open the comparison',
  reset: 'Start over',
} as const;
