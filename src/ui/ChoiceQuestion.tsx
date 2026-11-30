import { useId, useState } from 'react';

export function ChoiceQuestion<Answer extends string>({ question, choices, submitted, action, onSubmit }: {
  question: string;
  choices: readonly Readonly<{ value: Answer; label: string }>[];
  submitted: Answer | null;
  action: string;
  onSubmit: (answer: Answer) => void;
}) {
  const name = useId();
  const [selected, setSelected] = useState<Answer | null>(null);

  return (
    <form className="choice-question" onSubmit={event => {
      event.preventDefault();
      if (selected !== null && submitted === null) onSubmit(selected);
    }}>
      <fieldset disabled={submitted !== null}>
        <legend>{question}</legend>
        {choices.map(({ value, label }) => (
          <label className="choice" key={value}>
            <input type="radio" name={name} value={value} checked={(submitted ?? selected) === value}
              onChange={() => setSelected(value)} />
            {label}
          </label>
        ))}
      </fieldset>
      {submitted === null ? <button disabled={selected === null}>{action}</button> : null}
    </form>
  );
}
