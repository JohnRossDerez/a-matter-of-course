import { synthesisEvidence, synthesisIntro } from './content';

const experiments = [
  { chapter: 'ring', label: 'Traffic waves' },
  { chapter: 'spillback', label: 'Queues and spillback' },
  { chapter: 'route-choice', label: 'Route choice' },
  { chapter: 'shortcut', label: 'The shortcut' },
  { chapter: 'responsive-demand', label: 'Responsive demand' },
  { chapter: 'passengers', label: 'Bus waiting' },
] as const;

export type ExperimentChapter = (typeof experiments)[number]['chapter'];

export function SynthesisScene({ onReopen }: { onReopen: (chapter: ExperimentChapter) => void }) {
  return (
    <section id="synthesis" className="scene" aria-labelledby="synthesis-title">
      <div className="scene-inner">
        <h2 id="synthesis-title" tabIndex={-1}>What would improve this journey?</h2>
        {synthesisIntro}
        {synthesisEvidence}
        <details className="lesson-prompt">
          <summary>Reopen an experiment</summary>
          <div className="actions">
            {experiments.map(({ chapter, label }) => (
              <button className="secondary return-action" key={chapter} onClick={() => onReopen(chapter)}>{label}</button>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}
