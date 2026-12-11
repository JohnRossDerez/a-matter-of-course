import { RING_PRESETS } from '../../simulation/config';

export const explanationHeading = (
  <div className="scene-heading">
    <h2 id="explanation-title" tabIndex={-1}>How a slowdown passes from one car to the next</h2>
    <p className="lead">
      When the car ahead slows, continuing at the same speed would bring you closer to it.
      Follow the three steps below to see how that shrinking gap affects the cars farther back.
    </p>
  </div>
);

export const instabilityExplanation = (
  <>
    <h3>When a disturbance grows</h3>
    <p>
      On Road A, the following responses amplify the initial slowdown.
      Speed differences grow even after that first car resumes normal following.
      This is a sign of traffic-flow instability.
    </p>
    <p>
      On Road B, the same initial slowdown fades as the cars return toward a common speed.
      A momentary slowdown does not inevitably turn into a lasting jam.
      The way cars respond to one another changes the outcome.
    </p>
    <p>
      There is one more distinction to make. A particular car travels along the road.
      The region where cars are slow can move differently. Let's follow both in a fresh run.
    </p>
  </>
);

export const modelNotes = (
  <aside className="model-note" aria-label="Model assumptions and sources">
    <h3>The model behind the road</h3>
    <p>
      The Intelligent Driver Model, or IDM, uses a car's speed, the gap ahead,
      and its closing speed to calculate acceleration. Our cars are identical.
      There is one lane and no entering, leaving, or overtaking.
      <br />
      Reaction time remains unchanged, while the acceleration response is adjusted to demonstrate
      growth and damping over {RING_PRESETS.lowerResponse.duration} seconds.
    </p>
    <details>
      <summary>Inspect the equation and sources</summary>
      <p>
        v is speed, v₀ desired speed, s the gap, and Δv the car's speed minus its leader's.
        a is acceleration response, b comfortable braking, T desired time headway, and s₀ minimum gap.
      </p>
      <p className="equation">
        dv/dt = a [1 − (v/v₀)⁴ − (s*/s)²]<br />
        s* = s₀ + max(0, vT + vΔv / (2√(ab)))
      </p>
      <p className="note">
        <a href="https://traffic-simulation.de/info/info_IDM.html" target="_blank" rel="noopener">IDM description</a>
        {' ? '}
        <a href="https://ir.library.osaka-u.ac.jp/repo/ouka/all/93262/NewJPhys_10_033001.pdf" target="_blank" rel="noopener">
          Sugiyama ring experiment
        </a>
      </p>
    </details>
  </aside>
);

export const explanationPrerequisite = (
  <div className="empty-evidence">
    <p>
      Compare the two endings, then choose Follow the chain.
      We will look at how one car's response changes its neighbor's situation.
      Read as a page opens the explanation without completing the activity.
    </p>
  </div>
);

export const EXPLANATION_COPY = {
  tryCase: 'Try a new case',
  ready: 'Two moments. One marked car. One slow region.',
  reading: 'Reading does not mark the activity complete. '
    + 'Run the experiment and open this explanation to take part.',
  revisit: 'Revisit the experiment',
} as const;
