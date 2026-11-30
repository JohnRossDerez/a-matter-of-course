import type { ChangeEvent } from 'react';
import { getComparisonDuration, getPlaybackTime } from '../lesson/lesson';
import type { ActiveLesson } from '../lesson/types';
import { seconds } from '../simulation/units';
import { COMPARISON_COPY } from './content/comparison';
import type { LessonDispatch } from './types';

export function PlaybackControls({
  state,
  dispatch,
  manualMode,
  onShowFinal,
}: Readonly<{
  state: ActiveLesson;
  dispatch: LessonDispatch;
  manualMode: boolean;
  onShowFinal: () => void;
}>) {
  const time = getPlaybackTime(state);
  const duration = getComparisonDuration(state.comparison);
  const playing = state.playback.kind === 'playing';
  const ended = state.playback.kind === 'ended';
  const copy = COMPARISON_COPY.playback;

  function inspectTime(event: ChangeEvent<HTMLInputElement>) {
    dispatch({ kind: 'TimeInspected', time: seconds(event.target.valueAsNumber) });
  }

  function togglePlayback() {
    dispatch({ kind: playing ? 'PauseRequested' : 'PlayRequested' });
  }

  function replay() {
    dispatch({ kind: 'ReplayRequested' });
    if (manualMode) dispatch({ kind: 'PauseRequested' });
  }

  return (
    <div className="experiment-controls">
      <div className="clock-row">
        <label htmlFor="simulation-time">{copy.clock}</label>
        <output htmlFor="simulation-time" aria-live="off">
          {time.toFixed(1)} <span>/ {duration} s</span>
        </output>
      </div>
      <input
        id="simulation-time"
        type="range"
        min="0"
        max={duration}
        step="0.5"
        value={time}
        aria-valuetext={copy.time(time, duration)}
        onChange={inspectTime}
      />
      <div className="actions">
        <button disabled={ended} onClick={togglePlayback}>
          {playing ? copy.pause : copy.play}
        </button>
        <button className="secondary" onClick={replay}>{copy.replay}</button>
        <button className="text-button" onClick={onShowFinal}>
          {copy.final}
        </button>
      </div>
    </div>
  );
}
