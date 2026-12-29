'use client';

import { useState } from 'react';
import { amount, execute, type Decision, type Failure } from './ledger';
import styles from './replay.module.css';

const cuts = {
  request: 'Request lost',
  reply: 'Reply lost after commit',
  debit: 'Crash after transfer, before receipt',
  marker: 'Crash after marker, before transfer',
  expiry: 'Reply lost, then receipt expires',
};
const choices = { stop: 'Stop', B: 'Retry as B', A: 'Retry as A' };

function Trace({ failure, decision }: { failure: Failure; decision: Decision }) {
  const { before, outcome, transferred } = execute(failure, decision);
  const record = before.record === 'reserved' ? 'marker only' : before.record ? `receipt ${before.record}` : 'no record';
  return <div className={styles.trace}>
    <strong>{cuts[failure]}</strong>
    <div>£{before.transferred} moved · A: {record}</div>
    <div className={styles.action}>{outcome}</div>
    <div className={styles.total} data-match={transferred === amount}>
      £{transferred} transferred
      <span aria-hidden="true"><i style={{ width: `${50 * transferred / amount}%` }} /></span>
    </div>
  </div>;
}

export default function Replay() {
  const [decision, choose] = useState<Decision | null>(null);
  const [failure, setFailure] = useState<Failure>('reply');
  return <figure>
    <div className={styles.timeout}>Payment A · £{amount} · No reply by deadline</div>
    <div className={styles.buttons} role="group" aria-label="Checkout decision">
      {(['stop', 'B', 'A'] as const).map(id => <button key={id} type="button" aria-pressed={decision === id}
        onClick={() => choose(id)}>{choices[id]}</button>)}
    </div>
    {decision && <label className={styles.cut}>Second history
      <select value={failure} onChange={e => setFailure(e.target.value as Failure)}>
        {(['reply', 'debit', 'marker', 'expiry'] as const).map(id => <option key={id} value={id}>{cuts[id]}</option>)}
      </select>
    </label>}
    <div aria-live="polite" aria-atomic="true">
      {decision && <div className={styles.pair}>
        <Trace failure="request" decision={decision} />
        <Trace failure={failure} decision={decision} />
      </div>}
    </div>
    <figcaption>{decision ? 'Each choice reruns both histories from scratch. The notch marks one £40 payment. Try A with each failure and compare the record left before the retry.' : 'Choose what checkout should do. B is a fresh payment identifier. A repeats the original one. Both request the same £40 transfer.'}</figcaption>
  </figure>;
}
