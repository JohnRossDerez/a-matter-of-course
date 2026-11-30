import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RingChapter } from './features/ring-experiment/ui/RingChapter';
import type { SceneId } from './features/ring-experiment/ui/types';
import { RouteChoiceChapter } from './features/route-choice/ui/RouteChoiceChapter';
import type { RouteSceneId } from './features/route-choice/ui/RouteChoiceChapter';
import { SpillbackScene } from './features/spillback-experiment/ui/SpillbackScene';
import type { ShortcutSceneId } from './features/shortcut/lesson/types';
import { ShortcutChapter } from './features/shortcut/ui/ShortcutChapter';
import type { DemandSceneId } from './features/responsive-demand/lesson/types';
import { DemandChapter } from './features/responsive-demand/ui/DemandChapter';
import type { PassengerSceneId } from './features/passenger-outcomes/lesson/types';
import { PassengerChapter } from './features/passenger-outcomes/ui/PassengerChapter';
import { SynthesisScene } from './features/synthesis/ui/SynthesisScene';
import type { ExperimentChapter } from './features/synthesis/ui/SynthesisScene';

type AppScene = SceneId | 'spillback' | RouteSceneId | ShortcutSceneId | DemandSceneId | PassengerSceneId | 'synthesis';
type GuidedLocation = Readonly<{
  chapter: 'ring' | 'spillback' | 'route-choice' | 'shortcut' | 'responsive-demand' | 'passengers' | 'synthesis';
  ringScene: SceneId;
  routeScene: RouteSceneId;
  shortcutScene: ShortcutSceneId;
  demandScene: DemandSceneId;
  passengerScene: PassengerSceneId;
}>;

const courseMark = `${import.meta.env.BASE_URL}course-mark.svg`;

export function App() {
  const [landing, setLanding] = useState<'opening' | 'leaving' | 'entered'>('opening');
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [readingMode, setReadingMode] = useState(reducedMotion);
  const [guidedLocation, setGuidedLocation] = useState<GuidedLocation>({
    chapter: 'ring', ringScene: 'prediction', routeScene: 'route-road',
    shortcutScene: 'shortcut-prediction', demandScene: 'demand-improvement',
    passengerScene: 'passenger-crossing',
  });
  const showingSpillback = guidedLocation.chapter === 'spillback';
  const main = useRef<HTMLElement>(null);
  const header = useRef<HTMLElement>(null);
  const focusFrame = useRef<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const focusScene = useCallback((scene: AppScene) => {
    if (focusFrame.current !== null) cancelAnimationFrame(focusFrame.current);
    focusFrame.current = requestAnimationFrame(() => {
      const section = main.current?.querySelector<HTMLElement>(`#${scene}`);
      section?.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true });
      section?.scrollIntoView({ behavior: reducedMotion || readingMode ? 'instant' : 'smooth', block: 'start' });
      focusFrame.current = null;
    });
  }, [readingMode, reducedMotion]);

  const navigateRing = useCallback((scene: SceneId) => {
    if (!readingMode) {
      setGuidedLocation(current => ({ ...current, chapter: 'ring', ringScene: scene }));
    }
    focusScene(scene);
  }, [focusScene, readingMode]);

  function resetRingLocation() {
    setGuidedLocation(current => ({ ...current, ringScene: 'prediction' }));
    focusScene('prediction');
  }

  function openGuidedSpillback() {
    setReadingMode(false);
    setGuidedLocation(current => ({ ...current, chapter: 'spillback' }));
    focusScene('spillback');
  }

  function openRoad() {
    if (readingMode) focusScene('spillback');
    else openGuidedSpillback();
  }

  function returnToRing() {
    if (readingMode) {
      focusScene(guidedLocation.ringScene);
    } else {
      navigateRing(guidedLocation.ringScene);
    }
  }

  function navigateRoutes(scene: RouteSceneId) {
    if (!readingMode) {
      setGuidedLocation(current => ({ ...current, chapter: 'route-choice', routeScene: scene }));
    }
    focusScene(scene);
  }

  function openRouteChoice() {
    navigateRoutes(readingMode ? 'route-road' : guidedLocation.routeScene);
  }

  function openGuidedRouteChoice() {
    setReadingMode(false);
    setGuidedLocation(current => ({ ...current, chapter: 'route-choice' }));
    focusScene(guidedLocation.routeScene);
  }

  function navigateShortcut(scene: ShortcutSceneId) {
    if (!readingMode) {
      setGuidedLocation(current => ({ ...current, chapter: 'shortcut', shortcutScene: scene }));
    }
    focusScene(scene);
  }

  function openShortcut() {
    navigateShortcut(readingMode ? 'shortcut-prediction' : guidedLocation.shortcutScene);
  }

  function openGuidedShortcut() {
    setReadingMode(false);
    setGuidedLocation(current => ({ ...current, chapter: 'shortcut' }));
    focusScene(guidedLocation.shortcutScene);
  }

  function navigateDemand(scene: DemandSceneId) {
    if (!readingMode) {
      setGuidedLocation(current => ({ ...current, chapter: 'responsive-demand', demandScene: scene }));
    }
    focusScene(scene);
  }

  function openDemand() {
    navigateDemand(readingMode ? 'demand-improvement' : guidedLocation.demandScene);
  }

  function openGuidedDemand() {
    setReadingMode(false);
    setGuidedLocation(current => ({ ...current, chapter: 'responsive-demand' }));
    focusScene(guidedLocation.demandScene);
  }

  function navigatePassengers(scene: PassengerSceneId) {
    if (!readingMode) {
      setGuidedLocation(current => ({ ...current, chapter: 'passengers', passengerScene: scene }));
    }
    focusScene(scene);
  }

  function openGuidedPassengers() {
    setReadingMode(false);
    setGuidedLocation(current => ({ ...current, chapter: 'passengers' }));
    focusScene(guidedLocation.passengerScene);
  }

  function openSynthesis() {
    if (!readingMode) setGuidedLocation(current => ({ ...current, chapter: 'synthesis' }));
    focusScene('synthesis');
  }

  function reopenExperiment(chapter: ExperimentChapter) {
    switch (chapter) {
      case 'ring': return navigateRing(readingMode ? 'prediction' : guidedLocation.ringScene);
      case 'spillback': return openRoad();
      case 'route-choice': return openRouteChoice();
      case 'shortcut': return openShortcut();
      case 'responsive-demand': return openDemand();
      case 'passengers': return navigatePassengers('passenger-waiting');
    }
  }

  useEffect(() => () => {
    if (focusFrame.current !== null) cancelAnimationFrame(focusFrame.current);
  }, []);

  function changeReadingMode(checked: boolean) {
    if (focusFrame.current !== null) {
      cancelAnimationFrame(focusFrame.current);
      focusFrame.current = null;
    }
    setReadingMode(checked);
    main.current?.scrollTo({ top: 0, behavior: 'instant' });
  }

  return (
    <MotionConfig
      reducedMotion={reducedMotion || readingMode ? 'always' : 'never'}
      transition={{ type: 'tween', duration: reducedMotion || readingMode ? 0 : 0.28 }}
    >
      <AnimatePresence onExitComplete={() => {
        setLanding('entered');
        focusScene('prediction');
      }}>
        {landing === 'opening' ? (
          <motion.section className="course-landing" aria-labelledby="course-title"
            exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.8 }}>
            <motion.img src={courseMark} alt="" width="112" height="112"
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }} transition={{ duration: reducedMotion ? 0 : 1.2 }} />
            <h1 id="course-title">A Matter of Course</h1>
            <button type="button" onClick={() => setLanding('leaving')}>Start</button>
          </motion.section>
        ) : null}
      </AnimatePresence>
      <main ref={main} inert={landing !== 'entered'} className={readingMode ? 'chapter-layout reading-mode' : 'chapter-layout scene-mode'}>
        <header ref={header} className="site-header">
          <span className="site-wordmark">
            <img src={courseMark} alt="" width="32" height="32" />
            <span>A Matter of Course</span>
          </span>
          <div className="reader-settings">
            <button type="button" className="reader-toggle" aria-pressed={readingMode}
              onClick={() => changeReadingMode(!readingMode)}>
              Read as a page
            </button>
            <button type="button" className="reader-toggle" aria-pressed={reducedMotion}
              onClick={() => setReducedMotion(current => !current)}>
              Reduce motion
            </button>
          </div>
        </header>
        <RingChapter header={header} readingMode={readingMode} reducedMotion={reducedMotion}
          activeScene={guidedLocation.chapter === 'ring' ? guidedLocation.ringScene : null} navigate={navigateRing}
          onReset={resetRingLocation} onOpenRoad={openRoad} />
        <div hidden={!readingMode && !showingSpillback}>
          <SpillbackScene readingMode={readingMode}
            animate={showingSpillback && !readingMode && !reducedMotion}
            onOpenGuided={openGuidedSpillback}
            onBack={returnToRing}
            onNext={openRouteChoice} />
        </div>
        <RouteChoiceChapter
          readingMode={readingMode}
          animate={!readingMode && !reducedMotion}
          activeScene={guidedLocation.chapter === 'route-choice' ? guidedLocation.routeScene : null}
          navigate={navigateRoutes}
          onOpenGuided={openGuidedRouteChoice}
          onBack={openRoad}
          onNext={openShortcut}
        />
        <ShortcutChapter
          readingMode={readingMode}
          animate={!readingMode && !reducedMotion}
          activeScene={guidedLocation.chapter === 'shortcut' ? guidedLocation.shortcutScene : null}
          navigate={navigateShortcut}
          onOpenGuided={openGuidedShortcut}
          onBack={() => navigateRoutes('route-transfer')}
          onNext={openDemand}
        />
        <DemandChapter
          readingMode={readingMode}
          animate={!readingMode && !reducedMotion}
          activeScene={guidedLocation.chapter === 'responsive-demand' ? guidedLocation.demandScene : null}
          navigate={navigateDemand}
          onOpenGuided={openGuidedDemand}
          onBack={() => navigateShortcut(readingMode ? 'shortcut-transfer' : guidedLocation.shortcutScene)}
          onNext={() => navigatePassengers(readingMode ? 'passenger-crossing' : guidedLocation.passengerScene)}
        />
        <PassengerChapter
          readingMode={readingMode}
          animate={!readingMode && !reducedMotion}
          activeScene={guidedLocation.chapter === 'passengers' ? guidedLocation.passengerScene : null}
          navigate={navigatePassengers}
          onOpenGuided={openGuidedPassengers}
          onBack={() => navigateDemand(readingMode ? 'demand-transfer' : guidedLocation.demandScene)}
          onNext={openSynthesis}
        />
        <div hidden={!readingMode && guidedLocation.chapter !== 'synthesis'}>
          <SynthesisScene onReopen={reopenExperiment} />
        </div>
      </main>
    </MotionConfig>
  );
}
