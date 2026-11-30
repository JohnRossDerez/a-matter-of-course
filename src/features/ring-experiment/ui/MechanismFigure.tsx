import { motion } from 'motion/react';
import { useState } from 'react';
import { Feedback } from './Feedback';
import { DiagramArrow } from './DiagramArrow';
import { MECHANISM_STEPS } from './mechanism-content';

export function MechanismFigure({ readingMode }: Readonly<{ readingMode: boolean }>) {
  const [step, setStep] = useState(0);
  const current = MECHANISM_STEPS[step] ?? MECHANISM_STEPS[0];
  return (
    <figure className="mechanism-figure">
      <svg viewBox="0 0 600 240" role="img" aria-label="Schematic of three cars following to the right. A slowdown ahead changes the gap, then the following response.">
        <g aria-hidden="true">
          <path d="M10 135 H590 M10 185 H590" stroke="#c9ced2" strokeWidth="1" />
          <path d="M10 160 H590" stroke="#c9ced2" strokeDasharray="7 11" />
          {current.carPositions.map((x, index) => (
            <motion.g key={index} initial={false} animate={{ x, y: 160 }}>
              <rect x="-33" y="-16" width="66" height="32" rx="9" fill={index === 2 ? '#b77716' : '#707982'} />
              <path d="M8 -12 L18 -10 V10 L8 12Z M-21 -11 L-15 -9 V9 L-21 11Z" fill="#fff" />
              <path d="M-23 -18 h13 M14 -18 h10 M-23 18 h13 M14 18 h10" stroke="#343a40" strokeWidth="4" />
              <text x="0" y="62" textAnchor="middle" className="mechanism-label">
                {index === 1 ? <><tspan x={0} dy={-12}>Following</tspan><tspan x={0} dy="1em">car</tspan></> : index === 2 ? 'Car ahead' : 'Next car'}
              </text>
            </motion.g>
          ))}
          {step === 2 ? <motion.g key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <DiagramArrow d={current.mark} color="#175eb8" />
          </motion.g> : <motion.path d={current.mark} key={step} fill="none" stroke="#175eb8" strokeWidth="1.4"
            strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />}
          <text x={current.annotationX} y="72" textAnchor="middle" className="mechanism-label">
            {current.annotation}
          </text>
        </g>
      </svg>
      <div className="mechanism-caption">
        <div className="beat-choices" aria-label="Inspect the following chain">
          {MECHANISM_STEPS.map((item, index) => (
            <button key={item.title} className="beat-button" aria-pressed={step === index}
              onClick={() => setStep(index)}>{item.title}</button>
          ))}
        </div>
        {readingMode ? (
          <ol className="mechanism-reading">
            {MECHANISM_STEPS.map(item => <li key={item.title}><p>{item.text}</p></li>)}
          </ol>
        ) : <div aria-live="polite"><Feedback key={step}><p>{current.text}</p></Feedback></div>}
      </div>
    </figure>
  );
}
