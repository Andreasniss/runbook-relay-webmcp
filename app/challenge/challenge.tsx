"use client";

import { useRef, useState } from "react";
import { ArrowRight, CheckCircle2, ExternalLink, RotateCcw } from "lucide-react";
import { cases, recordedOn, resultFacts } from "./cases.mjs";

export default function Challenge() {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<string>();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const current = cases[index];
  const last = index === cases.length - 1;
  const correct = choice === current.answer;

  function selectCase(next: number) {
    setChoice(undefined);
    setIndex(next);
    buttons.current[next]?.focus();
  }

  return (
    <>
      <nav aria-label="Incident cases" className="case-picker">
        {cases.map(({ record, title }, i) => (
          <button key={record.id} ref={(button) => { buttons.current[i] = button; }}
            aria-current={index === i ? "step" : undefined}
            onClick={() => { if (index !== i) selectCase(i); }}>
            <span aria-hidden="true">0{i + 1}</span> {title}
          </button>
        ))}
      </nav>
      <section className="case-panel" key={current.record.id} aria-labelledby="case-question">
        <div className="case-meta">
          <span>{current.record.id} / {current.title}</span>
          <span>Recorded <time dateTime={recordedOn}>{recordedOn}</time></span>
        </div>
        <p>{current.setup}</p>
        <h2 id="case-question">{current.question}</h2>
        <div className="case-options" role="group" aria-labelledby="case-question">
          {current.choices.map((option) => (
            <button key={option} aria-pressed={choice === option}
              data-correct={choice && option === current.answer} onClick={() => setChoice(option)}>
              {option}
            </button>
          ))}
        </div>
        <div role="status" aria-atomic="true">
          {choice && <p className="case-answer">
            {correct && <CheckCircle2 size={18} />}
            <span>{correct ? "Correct." : "Check the record."} {current.answer}.</span>
          </p>}
        </div>
        {choice && (
          <>
            <dl>
              {resultFacts(current.record).map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <p>{current.explanation}</p>
            <details>
              <summary>Inspect the recorded fields</summary>
              <pre>{JSON.stringify(current.record, null, 2)}</pre>
              <small>Unknown means this field was absent from the record.</small>
            </details>
            <div className="case-actions">
              <a href="https://github.com/Andreasniss/runbook-relay-webmcp/blob/main/evals/control-plane/verification.json"
                target="_blank" rel="noreferrer">View evidence on GitHub <ExternalLink size={14} /></a>
              <button onClick={() => selectCase(last ? 0 : index + 1)}>
                {last ? <>Start again <RotateCcw size={16} /></> : <>Next case <ArrowRight size={16} /></>}
              </button>
            </div>
          </>
        )}
      </section>
    </>
  );
}
