import { TRANSFER_EVIDENCE } from '../../lesson/transfer';
import { TRANSFER_ROUTES } from '../../model/config';
import { routeNumber } from '../format';

const { start, moved, lowerDemand, savedOnAVehicleMinutesPerHour, addedOnBVehicleMinutesPerHour } = TRANSFER_EVIDENCE;

export const transferIntro = (
  <>
    <p className="lead">
      All {routeNumber.format(start.tripsPerHourOnA)} trips per hour start on Route A. It takes {start.minutesOnA} minutes.
      Route B always takes {start.minutesOnB} minutes.
    </p>
    <p>
      On Route A, every {TRANSFER_ROUTES.costs.tripsPerHourPerMinuteOnA} additional trips per hour add one minute.
      One traveler takes those travel times as given.
    </p>
  </>
);

export const groupQuestion = (
  <>
    Switching to B alone adds {start.minutesOnB - start.minutesOnA} minutes. If a group representing{' '}
    {moved.tripsPerHourOnB} trips per hour moves to B together, what happens to the average trip time across both roads? Why?
  </>
);

export const groupResultHeading = `The average falls to ${moved.meanMinutes} minutes`;

export const groupEvidence = (
  <>
    <table className="route-transfer-table">
      <caption>Travel times and trips per hour before and after the group move</caption>
      <thead>
        <tr><th scope="col">Road</th><th scope="col">Before</th><th scope="col">After</th></tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Route A</th>
          <td>{start.minutesOnA} min<br />{routeNumber.format(start.tripsPerHourOnA)} trips/h</td>
          <td>{moved.minutesOnA} min<br />{routeNumber.format(moved.tripsPerHourOnA)} trips/h</td>
        </tr>
        <tr>
          <th scope="row">Route B</th>
          <td>{start.minutesOnB} min<br />{start.tripsPerHourOnB} trips/h</td>
          <td>{moved.minutesOnB} min<br />{moved.tripsPerHourOnB} trips/h</td>
        </tr>
      </tbody>
    </table>
    <p>
      For every hour of traffic, the travelers who stay on A save a combined{' '}
      <strong>{routeNumber.format(savedOnAVehicleMinutesPerHour)} minutes</strong>.
      The group that moves to B spends <strong>{routeNumber.format(addedOnBVehicleMinutesPerHour)}</strong> extra minutes.
      The savings are larger, so the average falls from {start.meanMinutes} to {moved.meanMinutes} minutes.
    </p>
  </>
);

export const switchQuestion =
  'This split gives the lowest total travel time. Could one traveler on B save time by switching to A?';

export const switchEvidence = (
  <>
    <p>A traveler who moves from B to A goes from {moved.minutesOnB} minutes to {moved.minutesOnA} minutes.</p>
    <h3>What changes when fewer people travel?</h3>
    <p>
      With {lowerDemand.start.tripsPerHourOnA} trips per hour on the same roads, the best split keeps everyone on A
      at {lowerDemand.start.meanMinutes} minutes. Switching alone still takes longer, and moving the same group
      to B now raises the average to {lowerDemand.moved.meanMinutes} minutes.
    </p>
  </>
);
