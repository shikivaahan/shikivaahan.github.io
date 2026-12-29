"use client";

import { memo, useMemo, useRef, useState } from 'react';
import { usePlayback } from '../usePlayback';
import { activity, execute, uneven, uniform, type Run } from './batch';
import styles from './execution.module.css';

const Tracks = memo(function Tracks({ run, span }: { run: Run; span: number }) {
  return <div aria-hidden="true">
    {run.lanes.map(({ visits }, row) => (
      <div className={styles.track} key={row}>
        {visits.map(({ begin, acquire, enter, end }) => (
          <div key={begin} className={styles.visit} style={{ left: `${100 * begin / span}%`, width: `${100 * (end - begin) / span}%` }}>
            <span className={styles.local} style={{ flex: 1 }} />
            {acquire > begin + 1 && <span className={styles.wait} style={{ flex: acquire - begin - 1 }} />}
            {enter > acquire && <span className={styles.transfer} style={{ flex: enter - acquire }} />}
            <span className={styles.sun} style={{ flex: 1 }} />
          </div>
        ))}
      </div>
    ))}
    <div className={styles.finish} style={{ left: `${100 * run.elapsed / span}%` }} />
  </div>;
});

function Timeline({ run, time, span }: { run: Run; time: number; span: number }) {
  const cursor = `${100 * time / span}%`;
  return <div className={styles.timeline}>
    <div className={styles.line}>
      <b>{run.executor} · {run.elapsed} units</b>
      <div className={styles.outputs} aria-label="Completed flights in input order">
        {run.finishes.map((end, i) => <span key={i} className={time >= end ? styles.saved : undefined}
          aria-label={`Flight ${i + 1}: ${time >= end ? 'saved' : 'unfinished'}`}>{i + 1}</span>)}
      </div>
    </div>
    <div className={styles.rows}>
      <div className="relative">
        <Tracks run={run} span={span} />
        <div className={styles.future} style={{ left: cursor }} />
      </div>
      <div>{run.lanes.map((lane, i) => <div className={styles.status} key={i}>
        <span className="sr-only">Worker {i + 1}, flight </span>{activity(lane, time)}
      </div>)}</div>
    </div>
  </div>;
}

export default function Execution() {
  const figure = useRef<HTMLElement>(null);
  const [handoff, setHandoff] = useState(0);
  const [longPair, setLongPair] = useState(false);
  const runs = useMemo(() => {
    const workload = longPair ? uneven : uniform;
    return (['Serial', 'Threads', 'Processes'] as const).map(mode => execute(mode, workload, handoff));
  }, [handoff, longPair]);
  const [serial, threads, processes] = runs;
  const span = Math.max(serial.elapsed, threads.elapsed, processes.elapsed);
  const { play, pause, playing, seek, progress } = usePlayback(figure, span * 0.42, { poster: 6 / 32 });
  const elapsed = progress * span;
  const time = Math.abs(elapsed - Math.round(elapsed)) < 1e-10 ? Math.round(elapsed) : elapsed;
  const unit = Math.floor(time);
  const delta = threads.elapsed - serial.elapsed;
  return <figure ref={figure} data-animation="batch-execution" className={styles.figure}>
    <div className={styles.line}>
      <label>Delay per transfer
        <select className="ml-2" value={handoff} onChange={e => { setHandoff(Number(e.target.value)); seek(0); }}>
          {[0, 1, 2].map(n => <option key={n} value={n}>{n} {n === 1 ? 'unit' : 'units'}</option>)}
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={longPair}
        onChange={e => { setLongPair(e.target.checked); seek(0); }} />Long flights 1 and 2</label>
    </div>
    <div className={styles.transport}>
      <button onClick={playing ? pause : play}>{playing ? 'Pause' : progress === 1 ? 'Replay' : 'Play'}</button>
      <input type="range" aria-label="Elapsed model time" min={0} max={span} step={1} value={unit}
        onChange={e => seek(e.target.valueAsNumber / span)} />
      <span>{unit} / {span}</span>
    </div>
    <div className={styles.legend}>
      <span><i className={styles.local} />Local</span><span><i className={styles.wait} />Wait</span>
      <span><i className={styles.transfer} />Transfer</span><span><i className={styles.sun} />SPICE</span>
    </div>
    {runs.map(run => <Timeline key={run.executor} run={run} time={time} span={span} />)}
    <output className="block mt-4">
      {threads.transfers} queued calls, {threads.wait} worker-units waiting. The threads finish {delta === 0 ? 'with the serial loop' : `${Math.abs(delta)} units ${delta < 0 ? 'before' : 'after'} the serial loop`}.
    </output>
    <figcaption>
      Illustrative schedule, not measured seconds. Each row follows one worker. The number beside it is the flight in hand. A filled number above the rows means that result is ready. The pale part lies ahead; the dotted line marks the last result. Times and totals describe the whole run.
    </figcaption>
  </figure>;
}
