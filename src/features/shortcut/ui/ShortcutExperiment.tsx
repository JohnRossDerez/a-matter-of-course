import { motion } from 'motion/react';
import { currentShortcutComparison, SHORTCUT_EVIDENCE } from '../lesson/lesson';
import type { ShortcutAttempt, ShortcutEvent } from '../lesson/types';
import { isValidShortcutFlow } from '../model/model';
import { experimentIntro, paradoxExplanation, predictionFeedback, researchNote, tripNumber } from './content';
import { ShortcutFigure } from './ShortcutFigure';

const { closed, open } = SHORTCUT_EVIDENCE.highDemand;

export function ShortcutExperiment({ attempt, dispatch, readingMode, animate }: {
  attempt: ShortcutAttempt;
  dispatch: (event: ShortcutEvent) => void;
  readingMode: boolean;
  animate: boolean;
}) {
  const comparison = currentShortcutComparison(attempt);
  const { totalTripsPerHour, eachOutsideRoute, shortcutRoute, meanMinutes } = comparison;
  const revealed = attempt.kind === 'revealed';

  return (
    <>
      {experimentIntro}
      <p className="shortcut-demand">{tripNumber.format(totalTripsPerHour)} trips per hour throughout</p>
      <div className="shortcut-workbench">
        <ShortcutFigure comparison={comparison} />
        <div>
          <div className="shortcut-controls">
            <div className="actions">
              <button className={shortcutRoute ? 'secondary' : undefined} onClick={() => dispatch({
                kind: shortcutRoute ? 'close-shortcut' : 'open-shortcut',
              })}>{shortcutRoute ? 'Close the shortcut' : 'Open the shortcut'}</button>
            </div>
            {shortcutRoute ? (
              <>
                <label htmlFor="shortcut-flow">Trips per hour using the shortcut</label>
                <input id="shortcut-flow" type="range" min={0} max={totalTripsPerHour} step={100}
                  value={shortcutRoute.tripsPerHour} onChange={event => {
                    const tripsPerHourOnShortcut = event.currentTarget.valueAsNumber;
                    if (isValidShortcutFlow(tripsPerHourOnShortcut, totalTripsPerHour)) {
                      dispatch({ kind: 'change-allocation', tripsPerHourOnShortcut });
                    }
                  }} />
              </>
            ) : null}
          </div>
          <div className="shortcut-measurements" role="status">
            <dl>
              <div><dt>Each outside route</dt><dd>{eachOutsideRoute.minutes} min</dd>
                <dd>{tripNumber.format(eachOutsideRoute.tripsPerHour)} trips/hour</dd></div>
              {shortcutRoute ? (
                <div><dt>Shortcut route</dt><dd>{shortcutRoute.minutes} min</dd>
                  <dd>{tripNumber.format(shortcutRoute.tripsPerHour)} trips/hour</dd></div>
              ) : null}
              <div><dt>Average trip</dt><dd>{meanMinutes} min</dd></div>
            </dl>
            {shortcutRoute ? (
              <p className="note">One driver could take the shortcut in {shortcutRoute.minutes} minutes at this split.</p>
            ) : null}
          </div>
          {shortcutRoute ? (
            <button onClick={() => dispatch({ kind: 'reveal-equilibrium' })}>Show where nobody gains by switching</button>
          ) : null}
        </div>
      </div>
      <div role="status">
        {revealed || readingMode ? (
          <motion.div className="shortcut-evidence" initial={animate ? { opacity: 0, y: 5 } : false} animate={{ opacity: 1, y: 0 }}>
            <h3>At equilibrium, opening the shortcut adds {open.meanMinutes - closed.meanMinutes} minutes</h3>
            {revealed ? <p>{predictionFeedback[attempt.prediction]}</p> : null}
            <p>
              When all {tripNumber.format(open.totalTripsPerHour)} trips per hour use the shortcut, the average rises
              from <strong>{closed.meanMinutes} to {open.meanMinutes} minutes</strong>. One driver switching to either
              outside route would also take {open.eachOutsideRoute.minutes} minutes.
            </p>
            {paradoxExplanation}
          </motion.div>
        ) : null}
      </div>
      {revealed || readingMode ? researchNote : null}
    </>
  );
}
