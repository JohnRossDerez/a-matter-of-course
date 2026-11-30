import { useState } from 'react';
import { PREVIEW_ROUTES } from '../model/config';
import { routeSplit, travelMinutesOnA } from '../model/model';
import {
  groupIntro, groupTakeaway, groupWorkedExample, oneRoadIntro,
  roadRule, routeTerms, startingSplit, travelerFeedback, travelerIntro,
} from './content/preview';
import { routeNumber } from './format';
import { RouteFigure, SplitMeasures } from './RouteFigure';
import { RouteTransfer } from './RouteTransfer';
import './route-choice.css';

export type RouteSceneId = 'route-road' | 'route-traveler' | 'route-group' | 'route-transfer';

const demand = PREVIEW_ROUTES.totalTripsPerHour;
const previewTraffic = [500, 1000, demand] as const;
const groupMoves = [0, 500, 1000];

export function RouteChoiceChapter({ readingMode, animate, activeScene, navigate, onOpenGuided, onBack, onNext }: {
  readingMode: boolean;
  animate: boolean;
  activeScene: RouteSceneId | null;
  navigate: (scene: RouteSceneId) => void;
  onOpenGuided: () => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [traffic, setTraffic] = useState<number>(previewTraffic[0]);
  const [switchAnswer, setSwitchAnswer] = useState<'yes' | 'no' | null>(null);
  const [flowOnB, setFlowOnB] = useState(0);
  const split = routeSplit(PREVIEW_ROUTES, flowOnB);

  return (
    <>
      <div hidden={!readingMode && activeScene !== 'route-road'}>
        <section id="route-road" className="scene route-scene" aria-labelledby="route-road-title">
          <div className="scene-inner">
            <div className="scene-heading">
              <h2 id="route-road-title" tabIndex={-1}>How much longer when more people drive?</h2>
              {oneRoadIntro}
            </div>
            {readingMode ? (
              <div className="actions">
                <button onClick={onOpenGuided}>Open Chapter 3 in guided mode</button>
              </div>
            ) : null}
            <RouteFigure flowOnA={traffic} demand={demand} />
            <div className="actions" aria-label="Traffic on Route A" role="group">
              {previewTraffic.map(flow => (
                <button className="secondary" key={flow} aria-pressed={traffic === flow} onClick={() => setTraffic(flow)}>
                  {routeNumber.format(flow)} trips/hour
                </button>
              ))}
            </div>
            <p className="route-reading" role="status">
              At {routeNumber.format(traffic)} trips per hour, Route A takes{' '}
              <strong>{travelMinutesOnA(PREVIEW_ROUTES.costs, traffic)} minutes</strong>.
            </p>
            {roadRule}
            <div className="actions">
              <button onClick={() => navigate('route-traveler')}>Compare two roads</button>
              <button className="text-button" onClick={onBack}>Revisit the green light</button>
            </div>
          </div>
        </section>
      </div>
      <div hidden={!readingMode && activeScene !== 'route-traveler'}>
        <section id="route-traveler" className="scene route-scene" aria-labelledby="route-traveler-title">
          <div className="scene-inner">
            <div className="scene-heading">
              <h2 id="route-traveler-title" tabIndex={-1}>What if you switch alone?</h2>
              {travelerIntro}
            </div>
            <RouteFigure flowOnA={demand} flowOnB={0} demand={demand} />
            <SplitMeasures split={startingSplit} />
            <fieldset>
              <legend>Would switching to Route B save you time?</legend>
              <div className="actions">
                <button className="secondary" aria-pressed={switchAnswer === 'yes'} onClick={() => setSwitchAnswer('yes')}>
                  Yes, I would save time
                </button>
                <button className="secondary" aria-pressed={switchAnswer === 'no'} onClick={() => setSwitchAnswer('no')}>
                  No, I would take just as long
                </button>
              </div>
            </fieldset>
            <div role="status">
              {readingMode || switchAnswer !== null ? travelerFeedback : null}
            </div>
            <div className="actions">
              {readingMode || switchAnswer !== null ? (
                <button onClick={() => navigate('route-group')}>Move a group</button>
              ) : null}
              <button className="text-button" onClick={() => navigate('route-road')}>Revisit one road</button>
            </div>
          </div>
        </section>
      </div>
      <div hidden={!readingMode && activeScene !== 'route-group'}>
        <section id="route-group" className="scene route-scene" aria-labelledby="route-group-title">
          <div className="scene-inner">
            <div className="scene-heading">
              <h2 id="route-group-title" tabIndex={-1}>What if a group moves together?</h2>
              {groupIntro}
            </div>
            <RouteFigure flowOnA={split.tripsPerHourOnA} flowOnB={flowOnB} demand={demand} />
            <div className="actions" aria-label="Traffic moved to Route B" role="group">
              {groupMoves.map(flow => (
                <button className="secondary" key={flow} aria-pressed={flowOnB === flow} onClick={() => setFlowOnB(flow)}>
                  {flow === 0 ? 'Keep everyone on A' : `Move ${routeNumber.format(flow)} trips/hour to B`}
                </button>
              ))}
            </div>
            <div role="status">
              <SplitMeasures split={split} />
            </div>
            {readingMode || flowOnB > 0 ? (
              <>
                {flowOnB > 0 ? groupTakeaway : groupWorkedExample}
                {routeTerms}
              </>
            ) : null}
            <div className="actions">
              {readingMode || flowOnB > 0 ? (
                <button onClick={() => navigate('route-transfer')}>Try another pair of roads</button>
              ) : null}
              <button className="text-button" onClick={() => navigate('route-traveler')}>Revisit the individual choice</button>
            </div>
          </div>
        </section>
      </div>
      <div hidden={!readingMode && activeScene !== 'route-transfer'}>
        <section id="route-transfer" className="scene route-scene" aria-labelledby="route-transfer-title">
          <div className="scene-inner">
            <h2 id="route-transfer-title" tabIndex={-1}>Try another pair of roads</h2>
            <RouteTransfer readingMode={readingMode} animate={animate && activeScene === 'route-transfer'} />
            <div className="actions">
              <button onClick={onNext}>Try a shortcut</button>
              <button className="text-button" onClick={() => navigate('route-group')}>Revisit the group move</button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
