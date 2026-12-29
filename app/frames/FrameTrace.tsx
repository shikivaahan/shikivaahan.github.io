'use client';

import { useState } from 'react';
import { programs, run, type Stack } from './model';
import styles from './trace.module.css';

type Program = keyof typeof programs;
const choices = Object.keys(programs) as Program[];

function Row({ action, stack }: { action: string; stack: Stack }) {
  return <div className={styles.row}>
    <span>{action}</span>
    {stack.map(frame => <span className={styles.frame} key={frame.id}>
      <strong>{frame.id}</strong> {frame.byte ?? 'empty'}
    </span>)}
    {!stack.length && <span className={styles.none}>No frames left</span>}
  </div>;
}

export default function FrameTrace() {
  const [program, choose] = useState<Program>('Pop');
  const t = run(program);
  const byte = t.remaining.find(frame => frame.id === 'A')?.byte;
  return <figure>
    <fieldset className={styles.choices}>
      <legend>What does the called function do?</legend>
      {choices.map(choice => <button key={choice} type="button" aria-pressed={program === choice}
        onClick={() => choose(choice)}>{choice}</button>)}
    </fieldset>
    <div aria-live="polite" aria-atomic="true">
      {t.steps.map(step => <Row key={step.action} {...step} />)}
      <div className={styles.audit}>
        <strong>At return</strong>
        <span>Byte intact: {t.bytesIntact ? 'yes' : 'no'}</span>
        <span>Original depth: {t.balanced ? 'yes' : 'no'}</span>
        <span>A and B kept throughout: {t.protectedPrefix ? 'yes' : 'no'}</span>
      </div>
      <Row action="Caller pops" stack={t.remaining} />
      <div className={styles.result}>
        The caller removed <strong>{t.popped}</strong>. {byte === undefined
          ? 'Reading A now fails. Its byte is no longer live.'
          : `Reading A gives ${byte}.`}
        {t.remaining.some(f => f.id === 'B') && ' B is still on the stack.'}
      </div>
    </div>
    <figcaption>Each row shows the stack after the named action. The rightmost frame comes off next. The checks stop at return, before the caller’s own pop.</figcaption>
  </figure>;
}
