import type { ObservationKind } from '../lesson/experiment';

export const spillbackIntroduction = (
  <div className="scene-heading">
    <h2 id="spillback-title" tabIndex={-1}>No Room Ahead</h2>
    <p className="lead">
      Traffic is moving through this green light. There’s an exit farther down the road.
      What happens at the light if traffic stops leaving through that exit?
    </p>
  </div>
);

export const crossingChoices = {
  same: 'Yes, about the same number',
  unclear: 'We need to see more of the road',
} as const;

export const crossingFeedback = {
  same: 'Look past the lights. Junction B has a queue even though it lets through as much traffic as Junction A.',
  unclear: 'Look past the lights. The open road at A and the traffic backed up at B explain why the counts match.',
} satisfies Record<keyof typeof crossingChoices, string>;

export const crossingRoomPrompt = (
  <p>
    Try clearing some space beyond Junction B. The light stays green and the same number of drivers
    are trying to get through. Watch what happens to the crossing rate.
  </p>
);

export const spillbackExplanation = (
  <section className="spillback-explanation" aria-labelledby="spillback-explanation-title">
    <h3 id="spillback-explanation-title">Why traffic can stop at a green light</h3>
    <p>
      Picture a road with a green light and an exit farther ahead. At first, there’s room beyond the
      light, so vehicles can cross it and eventually leave through the exit.
    </p>
    <ol>
      <li>
        <strong>The last stretch fills first.</strong> When the exit closes, vehicles already heading
        toward it keep arriving. Every vehicle that enters that stretch stays there until it can leave.
      </li>
      <li>
        <strong>The next stretch starts to fill.</strong> As the last stretch runs out of room, it can
        take fewer vehicles from the stretch behind it. Now that stretch has more vehicles entering
        than leaving. The same process can repeat farther back along the road.
      </li>
      <li>
        <strong>The queue reaches the green light.</strong> Drivers are allowed to cross, but the stretch
        they would enter is crowded. They can cross only as space becomes available.
      </li>
      <li>
        <strong>The approach fills too.</strong> If vehicles keep arriving at the light faster than
        they can cross, the queue extends to the other side of the junction. That is <strong>spillback</strong>.
        The back of the queue moves upstream while individual vehicles still travel toward the exit.
      </li>
    </ol>
    <p>
      Reopening the exit starts the process of clearing the road. The last stretch begins to drain first.
      The light can pass more traffic once space opens just beyond it. Vehicles farther back can still be waiting.
    </p>
  </section>
);

export const observationCopy = {
  open: { action: 'Close the far exit', feedback: 'Traffic crosses the green light and leaves at the far exit. Compare those two rates after you close the exit.' },
  'exit-closed': { action: 'Watch traffic build up at the exit', feedback: 'Nobody can leave at the far end, but vehicles still move into the last stretch. Those vehicles have to stay somewhere, so that stretch starts to fill.' },
  'exit-queue': { action: 'Follow the queue toward the light', feedback: 'Look at the darker stretches near the exit. As each one fills, it leaves less room for vehicles from the stretch behind it. There’s still room just beyond the green light. Check its crossing rate.' },
  'light-slowing': { action: 'Watch what happens on the approach', feedback: 'Now the stretch just beyond the light is getting crowded. Fewer vehicles can cross, even though the light is still green. Where will the vehicles that can’t cross go?' },
  spillback: { action: 'Reopen the far exit', feedback: 'Look to the left of the light. Vehicles are arriving on the approach faster than they can cross, so the approach fills too. The queue has spread back through the junction.' },
  reopened: { action: 'Watch traffic near the exit', feedback: 'Traffic starts leaving at the far exit. The backup still reaches the green light.' },
  'exit-draining': { action: 'Follow the recovery back to the light', feedback: 'The far end of the road is clearing. The stretch just beyond the green light is still crowded, so little traffic can cross it.' },
  'light-recovering': { action: 'Skip ahead until the entrance queue clears', feedback: 'Space has opened up at the green light, so more traffic can cross. The backup still reaches the entrance, where new arrivals are waiting outside.' },
  recovered: { action: null, feedback: 'The entrance queue has cleared. Traffic crosses the green light at its original rate again.' },
} satisfies Record<ObservationKind, { action: string | null; feedback: string }>;

export const busJunctionPrompt = (
  <>
    <h3>Would you get through this green light?</h3>
    <p>
      You’re on a bus waiting at a different junction. The light turns green, but the short stretch
      beyond it is full. Which change would get traffic moving across the junction?
    </p>
  </>
);

export const busJunctionChoices = {
  green: 'Keep the light green for longer',
  space: 'Clear space just beyond the light',
} as const;

export const busJunctionFeedback = {
  green: 'The light already gives drivers permission to cross. As long as the next stretch stays full, there’s nowhere for them to go.',
  space: 'Once there’s somewhere to go beyond the light, vehicles waiting on the approach can start crossing.',
} satisfies Record<keyof typeof busJunctionChoices, string>;

export const routeChoiceHandoff = (
  <p>
    When one route backs up, what happens if drivers switch to another?
  </p>
);
