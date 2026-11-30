import { COMPARISON_DISTURBANCE } from '../../simulation/config';
import type { RingComparison } from '../../simulation/types';
import type { Seconds } from '../../simulation/units';
import { PLAYBACK_SCALE } from '../config';

export const comparisonHeading = (
  <div className="scene-heading">
    <h2 id="comparison-title" tabIndex={-1}>Compare how the two roads respond</h2>
    <p className="lead">
      Both roads start with the same spacing, and Car 0 gets the same brief slowdown.
      Only the acceleration setting changes, so we can compare how it affects the traffic.
    </p>
  </div>
);

export const comparisonLegend = (
  <>
    <ul className="experiment-legend" aria-label="How to read the cars">
      <li>
        <span className="tag-key" aria-hidden="true" />
        <span className="legend-copy">
          <strong>Car 0</strong>
          <span>The blue outline stays with the same car.</span>
        </span>
      </li>
      <li>
        <span className="speed-keys" aria-hidden="true">
          <span className="speed-key" />
          <span className="speed-key speed-key-fast" />
        </span>
        <span className="legend-copy">
          <strong>Car speed</strong>
          <span>Amber shows slower cars; gray shows faster cars.</span>
        </span>
      </li>
    </ul>
    <p className="experiment-instruction">Follow Car 0 and notice how the nearby cars change speed.</p>
  </>
);

export const COMPARISON_ROADS = [
  {
    key: 'lowerResponse',
    name: 'A',
    outcome: 'The slowdown grew',
    caption: 'Gentler acceleration',
  },
  {
    key: 'higherResponse',
    name: 'B',
    outcome: 'The slowdown faded',
    caption: 'Stronger acceleration',
  },
] as const satisfies readonly {
  key: keyof RingComparison;
  name: string;
  outcome: string;
  caption: string;
}[];

export const COMPARISON_COPY = {
  road: (name: string) => `Road ${name}`,
  roadAtTime: (name: string, time: Seconds) => `Road ${name} at ${time.toFixed(1)} seconds`,
  playback: {
    clock: 'Time elapsed on both roads',
    time: (time: Seconds, duration: Seconds) => `${time.toFixed(1)} seconds of ${duration} seconds`,
    play: 'Play',
    pause: 'Pause',
    replay: 'Replay',
    final: 'Show final comparison',
    note: `${PLAYBACK_SCALE} simulated seconds per second of playback. Drag the clock to pause and inspect.`,
    manual: ' Manual inspection is on; Play is optional.',
  },
  results: {
    heading: 'The same slowdown can lead to different outcomes',
    context: " In A, differences between the cars' speeds grew. "
      + 'In B, the cars nearly returned to a common speed. '
      + 'What changed in the chain of following responses?',
    reflection: 'Your thought before the run:',
    reflectionPrompt: 'What would you keep, and what would you change? This note is yours; it is not graded.',
    continue: 'Follow the chain',
    invitation: (duration: Seconds) => 'Do the differences grow, or settle down? '
      + `Play through ${duration} s, or show the final comparison to check your prediction.`,
  },
  evidence: {
    summary: 'Look closer at the recorded evidence',
    settings: (comparison: RingComparison) =>
      `The acceleration setting is ${comparison.lowerResponse.config.response} m/s² on Road A and `
      + `${comparison.higherResponse.config.response} m/s² on Road B. `
      + `Both runs start Car 0 at ${COMPARISON_DISTURBANCE.amount} m/s below the other cars.`,
    traces: (comparison: RingComparison) =>
      'Each line follows one car; blue follows Car 0. Amber sections are slower. '
      + 'A break marks crossing 0 m. Only history up to the shared clock is drawn. '
      + `Amber is below ${(comparison.lowerResponse.config.desiredSpeed * 0.5).toFixed(2)} m/s; `
      + `darker amber is below ${(comparison.lowerResponse.config.desiredSpeed * 0.25).toFixed(3)} m/s.`,
    endpoint: (comparison: RingComparison, duration: Seconds) =>
      `At ${duration} s, the speed spread, measured as standard deviation, is `
      + `${comparison.lowerResponse.diagnostics.finalSpeedSd.toFixed(5)} m/s in A and `
      + `${comparison.higherResponse.diagnostics.finalSpeedSd.toFixed(5)} m/s in B.`,
    earlier: ' These are endpoint values; the diagrams currently show an earlier moment.',
  },
  preparing: 'Preparing and checking the recorded runs. Your rings will be ready to inspect in a moment.',
  prerequisite: 'Make a prediction above and run the experiment. You can also keep scrolling to read.',
  reset: 'Start over',
} as const;
