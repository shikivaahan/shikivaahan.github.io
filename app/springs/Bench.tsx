"use client";

import { useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { compare, history, physical, visit, type Side, type State } from "./motion";
import { Rig, copper, fmt, signed } from "./Rig";
import styles from "./bench.module.css";

type Clock = ReturnType<typeof usePlayback>;

function Play({ clock, start, from = 0 }: { clock: Clock; start: string; from?: number }) {
  const { playing, progress } = clock;
  return <button type="button" className={styles.play} onClick={playing ? clock.pause : clock.play}>
    <svg width="17" height="17" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d={playing ? "M2 1h4v14H2zM10 1h4v14h-4z" : "M2 1L15 8 2 15Z"} />
    </svg>
    {playing ? "Pause" : progress === 1 ? "Replay" : progress === from ? start : progress > 0 ? "Resume" : "Run"}
  </button>;
}

function Order({ right, change }: {right: boolean; change: (next: boolean) => void}) {
  return <div className={styles.options} role="group" aria-label="Visit order">
    <button type="button" aria-pressed={!right} onClick={() => change(false)}>Left first</button>
    <button type="button" aria-pressed={right} onClick={() => change(true)}>Right first</button>
  </div>;
}

function Gap({ state }: {state: State}) {
  return <b style={{color: copper}}>{state.extension === 0 ? "Relaxed · 0" : `${state.extension > 0 ? "Stretch" : "Compression"} ${signed(state.extension)}`}</b>;
}

export function Experiment() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 12);
  const [both, setBoth] = useState(true);
  const t = 4 * Math.PI * clock.progress;
  const state = physical(t, both);
  function setPush(together: boolean) {
    setBoth(together);
    clock.seek(0);
  }
  return <figure ref={figure} className={styles.bench} data-animation="equal-shove">
    <div className={styles.row}>
      <div className={styles.options} role="group" aria-label="Initial push">
        <button type="button" aria-pressed={both} onClick={() => setPush(true)}>Push both</button>
        <button type="button" aria-pressed={!both} onClick={() => setPush(false)}>Left only</button>
      </div>
      <Play clock={clock} start="Release" />
    </div>
    <Rig state={state} title={both ? "Equal initial velocities" : "Only the left mass starts moving"} />
    <div className={styles.row}>
      <span>Middle spring</span><Gap state={state} />
    </div>
    <div className={styles.scrub}>
      <input type="range" aria-label="Physical time" aria-valuetext={`Time ${fmt(t, 2)}`} min={0} max={800} value={Math.round(800*clock.progress)} onChange={e => clock.seek(e.target.valueAsNumber/800)} />
      <span>t = {fmt(t, 2)}</span>
    </div>
    <figcaption>Blue arrows show velocity. The dashed gauge moves with the left block and spans one relaxed spring. Watch where the copper mark on the right falls. Try giving only the left mass a push.</figcaption>
  </figure>;
}

const cuts = [0, .1, .5, .6, 1];
const initial = physical(0);
const visitName = {left: "Left", right: "Right"};

export function Inspection() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 14);
  const [right, setRight] = useState(false);
  const first = right ? "right" : "left", second = right ? "left" : "right";
  const partial = visit(initial, first, 1);
  const p = clock.progress;
  const stage = p === 1 ? 4 : cuts.findIndex(at => p < at) - 1;
  const active: Side = stage < 2 ? first : second;
  const held: Side = stage < 2 ? second : first;
  const read = stage === 0 || stage === 2;
  const done = stage === 4;
  const local = done ? 1 : (p - cuts[stage]) / (cuts[stage+1] - cuts[stage]);
  const duration = read ? 0 : local;
  const state = visit(stage < 2 ? initial : partial, active, duration);
  const times = {[first]: stage < 2 ? duration : 1, [second]: stage < 2 ? 0 : duration};
  const labels = [`Read ${second}`, `Move ${first}`, `Read ${first}`, `Move ${second}`, "Result"];
  return <figure ref={figure} className={styles.bench} data-animation="solver-visits">
    <div className={styles.row}>
      <Order right={right} change={next => { setRight(next); clock.pause(); }} />
      <Play clock={clock} start="Run loop" />
    </div>
    <div className={styles.tape}>
      {cuts.map((at, i) => <button type="button" key={i} aria-current={stage === i ? "step" : undefined}
        onClick={() => clock.seek(i === 1 || i === 3 ? (at + cuts[i+1])/2 : at)}>{labels[i].replace(" ", "\n")}</button>)}
    </div>
    <div className={styles.explain}>
      {done ? <>Both clocks show 1. The {second} mass is ahead by <b>{fmt(Math.abs(state.extension))}</b>.</>
        : <><b>{visitName[active]}</b> {read ? "reads" : "uses"} the <b>{stage < 2 ? "old" : "new"} {held}</b> position, {fmt(state[held].x)} at t = {times[held]}.</>}
    </div>
    <Rig state={state} title={done ? "Completed step" : `Solving ${active}, ${held} held fixed`} selected={done ? undefined : active} transfer={read ? local : undefined} />
    <div className={styles.row}><span>Middle spring</span><Gap state={state} /></div>
    <div className={styles.memory}>
      {(["left", "right"] as const).map(side => <div key={side} className={active === side && !done ? styles.active : ""}>
        <div className={styles.row}><strong>{visitName[side]}</strong> <span>{done ? "Stored" : side === held ? "Held" : read ? "Reading" : "Solving"}</span></div>
        <div className={styles.track}><div style={{transform: `scaleX(${times[side]})`}} /></div>
        <div>Local t = {fmt(times[side], 2)}</div>
        <div>Position {fmt(state[side].x)}</div>
        <div>Velocity {fmt(state[side].v)}</div>
      </div>)}
    </div>
    <input type="range" min={0} max={1000} value={Math.round(1000*p)} aria-label="Loop progress" aria-valuetext={`${labels[stage]}, left time ${fmt(times.left,2)}, right time ${fmt(times.right,2)}`} onChange={e => clock.seek(e.target.valueAsNumber/1000)} />
    <figcaption>The dot carries a position to the outlined block. The clocks belong to two separate solves, not the apparatus. A held block keeps its stored velocity. Select a move to freeze it halfway through.</figcaption>
  </figure>;
}

function Energy({ state, title }: { state: State; title: string }) {
  return <div className={styles.system}>
    <div className={styles.row}><strong>{title}</strong><span style={{color:copper}}>y − x = {signed(state.extension)}</span></div>
    <Rig state={state} title={title} compact />
    <div className={styles.bar} role="img" aria-label={`Kinetic ${fmt(state.kinetic)}, outer springs ${fmt(state.outer)}, middle spring ${state.middle.toPrecision(5)}`}>
      <span style={{width: `${100*state.kinetic}%`}} />
      <span style={{width: `${100*state.outer}%`}} />
      <span style={{width: `${100*state.middle}%`}} />
    </div>
    <div className={styles.row}>
      <span style={{color:copper}}>Middle energy {state.middle && state.middle < .00001 ? state.middle.toExponential(2) : fmt(state.middle)}</span>
      <b>Total {fmt(state.total)}</b>
    </div>
  </div>;
}

const end = 6;

// Between stored steps, solve a shorter final pair. A straight segment
// through the grid points would miss the actual sign changes of this trace.
function Trace({ grid, t, state, right, seek }: {
  grid: State[]; t: number; state: State; right: boolean; seek: (fraction: number) => void;
}) {
  const n = (grid.length - 1) / end;
  const last = Math.floor(t*n);
  const [zoom, setZoom] = useState(false);
  const { samples, factor } = useMemo(() => {
    const values = Array.from({length: 64*end + 1}, (_, i) =>
      compare(i*n/64, 1/n, right, grid).split.extension);
    const peak = Math.max(...values.map(Math.abs));
    const factor = zoom ? Math.max(1, Math.floor(.85/peak)) : 1;
    return { factor, samples: values.map((v,i) => `${i*120/64},${(-60*v*factor).toFixed(3)}`).join(" ") };
  }, [grid, n, right, zoom]);
  const x = 720*t/end, y = -60*state.extension*factor;
  return <>
    <div className={styles.row}>
      <span>{Number.isInteger(t*n) ? "Full step" : "Partial step"} · t = {Number(t.toFixed(3))}</span>
      {n > 1 && <button type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
        {zoom ? `×${factor} · Reset scale` : "Magnify stretch"}
      </button>}
    </div>
    <div className={styles.trace}>
    <svg viewBox="-8 -60 736 120" preserveAspectRatio="none" fill="none" aria-hidden="true">
      {Array.from({ length: end+1 }, (_, i) => <path key={i} d={`M${120*i} -55v110`} stroke="var(--line)" strokeWidth="1.5" />)}
      <path d="M0 0H720" stroke="var(--blue)" strokeWidth="2" strokeDasharray="6 4" />
      <defs><clipPath id="stretch-history"><rect x="-1" y="-60" width={x+1} height="120" /></clipPath></defs>
      <polyline points={samples} clipPath="url(#stretch-history)" stroke={copper} strokeWidth="3" />
      {n <= 4 && grid.slice(0,last+1).map((s,i) => <circle key={i} cx={120*i/n} cy={-60*s.extension*factor} r="4" fill={copper} />)}
      <path d={`M${x} -55v110`} stroke="var(--ink)" strokeWidth="2" />
      <circle cx={x} cy={y} r="7" fill={copper} />
    </svg>
    <div className={styles.row}>{[0,1,2,3,4,5,6].map(i => <span key={i}>{i}</span>)}</div>
    <input type="range" min={0} max={end*n} value={Math.round(t*n)} aria-label="Comparison time" aria-valuetext={`Time ${Number(t.toFixed(5))}`} onChange={e => seek(e.target.valueAsNumber/(end*n))} />
    </div>
  </>;
}

export function Bench() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 15, 1/end);
  const [right, setRight] = useState(false);
  const [n, setN] = useState(1);
  const grid = useMemo(() => history(end*n, 1/n, right), [n, right]);
  const t = clock.progress * end;
  const { coupled, split, before, partial } = compare(t*n, 1/n, right, grid);
  const first = right ? "right" : "left", second = right ? "left" : "right";
  const previous = Math.max(0, Math.ceil(t*n)-1) / n;
  return <figure ref={figure} className={styles.bench} data-animation="energy-test">
    <div className={styles.row}>
      <Order right={right} change={next => {setRight(next); clock.pause();}} />
      <Play clock={clock} start="Continue" from={1/end} />
    </div>
    <div className={styles.steps} role="group" aria-label="Step size">
      <span>Step</span>
      {[1,2,4,8,16,32].map(m => <button type="button" key={m} aria-pressed={m===n} onClick={() => {
        setN(m);
        clock.seek(Math.round(t*m)/(end*m));
      }}>{m === 1 ? "1" : `1/${m}`}</button>)}
    </div>
    <Energy title="Together" state={coupled} />
    <Energy title="After both visits" state={split} />
    <div className={styles.key}><span>Motion</span><span>Outer springs</span><span>Middle</span></div>
    <strong>Middle stretch over time</strong>
    <Trace grid={grid} t={t} state={split} right={right} seek={clock.seek} />
    <div className={styles.row}>
      <button type="button" disabled={t === 0} onClick={() => clock.seek(previous/end)}>Back one</button>
      <button type="button" onClick={() => clock.seek(1/end)}>At t = 1</button>
      <button type="button" disabled={t === end} onClick={() => clock.seek((Math.floor(t*n)+1)/(end*n))}>Next step</button>
    </div>
    <details>
      <summary>Inspect the last two reads and stored states</summary>
      {t === 0 ? "No visits yet. Both velocities start at +1." : <>
        <div>The {first} mass reads the old {second} position: {fmt(before[second].x)} at t = {Number(previous.toFixed(5))}.</div>
        <div>The {second} mass reads the new {first} position: {fmt(partial[first].x)} at t = {Number(t.toFixed(5))}.</div>
      </>}
      <table>
        <caption>Position above velocity</caption>
        <thead><tr><th>State</th><th>Left</th><th>Right</th></tr></thead>
        <tbody>{Object.entries({"Together":coupled,"Before loop":before,"After first":partial,"After both":split}).map(([name,s]) =>
          <tr key={name}><th>{name}</th>{[s.left,s.right].map((m,i) => <td key={i}>{fmt(m.x)}<br />{fmt(m.v)}</td>)}</tr>
        )}</tbody>
      </table>
    </details>
    <figcaption>The copper trace shows what the loop would return if stopped at each time, shortening the last step as needed. The dashed line is the exact answer, zero. Drag to inspect complete steps. Magnification changes only the trace.</figcaption>
  </figure>;
}
