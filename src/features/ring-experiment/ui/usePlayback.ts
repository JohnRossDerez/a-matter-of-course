import { useEffect } from 'react';
import type { RefObject } from 'react';
import { seconds } from '../simulation/units';
import { MIN_VISIBLE_SCENE_PIXELS, PLAYBACK_SCALE } from './config';
import type { LessonDispatch } from './types';

type PlaybackLifecycle = Readonly<{
  playing: boolean;
  attemptId: number;
  readingMode: boolean;
  reducedMotion: boolean;
  comparisonScene: RefObject<HTMLElement | null>;
  header: RefObject<HTMLElement | null>;
  dispatch: LessonDispatch;
}>;

export function usePlayback({ playing, attemptId, readingMode, reducedMotion, comparisonScene, header, dispatch }: PlaybackLifecycle) {
  useEffect(() => {
    const scene = comparisonScene.current;
    if (!scene) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => !entry.isIntersecting)) dispatch({ kind: 'SceneLeft' });
    }, { threshold: 0 });
    observer.observe(scene);
    const onVisibility = () => {
      if (document.hidden) dispatch({ kind: 'DocumentHidden' });
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [comparisonScene, dispatch]);

  useEffect(() => {
    // A preference change pauses existing playback. Explicit Play still works.
    dispatch({ kind: 'PauseRequested' });
  }, [readingMode, reducedMotion, dispatch]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let previous: number | null = null;
    const advance = (now: number) => {
      if (document.hidden) { dispatch({ kind: 'DocumentHidden' }); return; }
      const scene = comparisonScene.current;
      const bounds = scene?.getBoundingClientRect();
      const headerBottom = header.current?.getBoundingClientRect().bottom ?? 0;
      // Snapping can leave a subpixel strip below the sticky header.
      const visibleHeight = bounds
        ? Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, headerBottom)
        : 0;
      if (visibleHeight < MIN_VISIBLE_SCENE_PIXELS) {
        dispatch({ kind: 'SceneLeft' });
        return;
      }
      if (previous !== null) {
        dispatch({ kind: 'PlaybackAdvanced', attemptId, delta: seconds((now - previous) / 1000 * PLAYBACK_SCALE) });
      }
      previous = now;
      frame = requestAnimationFrame(advance);
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [playing, attemptId, comparisonScene, header, dispatch]);
}
