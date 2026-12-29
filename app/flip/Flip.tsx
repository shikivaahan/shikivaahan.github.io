"use client";

import { useMemo, useRef, useState } from 'react';
import { usePlayback } from '../usePlayback';
import { duration, hz, simulate, type Axis, type Vector } from './model';
import styles from './flip.module.css';

const blue = '#105492', rust = '#a33a12';
const last = duration*hz;
const chartX = (i: number) => 37 + 275*i/last;
const chartY = (angle: number) => 86 - angle*0.42;

// Orthographic camera, looking from (3,-4,3), with the initial normal up.
function project([x,y,z]: Vector, length: number) {
  return { x: 160 + length*(.8*x+.6*y), y: 139 + length*(1.8*x-2.4*y-5*z)/Math.sqrt(34) };
}

type Run = ReturnType<typeof simulate>;
function Sail({frame: {X,Y,N}, H, mass}: {frame: Run['frames'][number], H: Vector, mass: number}) {
  const x = project(X,104), y = project(Y,104), n = project(N,118), h = project(H,132/Math.hypot(...H));
  const front = 3*N[0]-4*N[1]+3*N[2] >= 0;
  const angle = Math.atan2(n.y-139,n.x-160)*180/Math.PI;
  return <svg className={styles.sail} viewBox="0 0 320 278" role="img" aria-label={`Oblique view of the rotating cross. ${front ? 'Blue front' : 'Ochre back'} facing the viewer.`}>
    <path d={`M42 139A118 ${354/Math.sqrt(34)} 0 0 1 278 139`} fill="none" stroke="#8998ac" strokeDasharray="2 5" />
    <path d="M160 139V38" stroke="#728298" strokeDasharray="2 3" />
    <g transform={`matrix(${x.x-160} ${x.y-139} ${y.x-160} ${y.y-139} 160 139)`}>
      <path d="M1 0L0 1 -1 0 0 -1Z" fill={front ? '#99c7e7' : '#ebc08b'} stroke="#435675" strokeWidth=".014" />
      <path d="M1 0L0 1V0L-1 0 0-1V0Z" fill="white" opacity=".28" />
      <path d="M.5 .5L-.5 -.5M.5 -.5L-.5 .5M.75 .25L-.25 -.75M-.75 -.25L.25 .75M.75 -.25L-.25 .75M-.75 .25L.25 -.75" fill="none" stroke="white" strokeWidth=".008" />
    </g>
    <line x1={320-x.x} y1={278-x.y} x2={x.x} y2={x.y} stroke="#35465e" strokeWidth={mass*.85} />
    <line x1={320-y.x} y1={278-y.y} x2={y.x} y2={y.y} stroke="#35465e" strokeWidth={(10-mass)*.85} />
    <path d={`M42 139A118 ${354/Math.sqrt(34)} 0 0 0 278 139`} fill="none" stroke="#647893" strokeDasharray="7 4" />
    <line x1="160" y1="139" x2={h.x} y2={h.y} stroke="var(--ink)" strokeWidth="2" strokeDasharray="5 4" />
    <rect x={h.x-3.5} y={h.y-3.5} width="7" height="7" fill="var(--ink)" />
    <circle cx={y.x} cy={y.y} r="6" fill={rust} stroke="white" strokeWidth="1.5" />
    <line x1="160" y1="139" x2={n.x} y2={n.y} stroke={blue} strokeWidth="3" strokeDasharray={front ? undefined : '3 2'} />
    <path transform={`translate(${n.x} ${n.y}) rotate(${angle})`} d="M0 0L-12 -5V5Z" fill={blue} />
    {Math.abs(N[2]) < Math.sin(Math.PI/180) && <circle cx={n.x} cy={n.y} r="9" stroke={blue} strokeWidth="2" fill="none" />}
    <circle cx="160" cy="139" r="4" fill="white" stroke="#35465e" />
  </svg>;
}

export default function Flip() {
  const ref = useRef<HTMLElement>(null);
  const {progress, playing, play, pause, seek} = usePlayback(ref, duration);
  const [mass, setMass] = useState(7);
  const [axis, setAxis] = useState<Axis>('y');
  const [error, setError] = useState(.01);
  const run = useMemo(() => {
    const data = simulate(mass, axis, error);
    function trace(key: 'turn' | 'brace') {
      let line = '';
      for (let i=0; i<=last; i+=4) line += `${chartX(i).toFixed(2)},${chartY(data.frames[i][key]).toFixed(2)} `;
      return line;
    }
    let visits = 0;
    for (let i=0; i<last; i++) {
      if (Math.abs(data.frames[i].turn-90)<=5) visits++;
    }
    return {...data, normal: trace('turn'), corner: trace('brace'), dwell: visits/hz};
  }, [mass, axis, error]);
  const i = Math.round(progress*last), f = run.frames[i];
  return <figure ref={ref} data-animation="flip-sail" className={styles.figure}>
    <div className={styles.options}>
      <label>Spin about<select value={axis} onChange={e => {seek(0); setAxis(e.target.value as Axis);}}>
        <option value="y">y brace</option><option value="x">x brace</option><option value="z">Normal</option>
      </select></label>
      <label>Mass x : y<select value={mass} onChange={e => {seek(0); setMass(+e.target.value);}}>
        {[5,6,7,8].map(m => <option key={m} value={m}>{m} : {10-m} kg</option>)}
      </select></label>
      <label>Extra rate<select value={error} onChange={e => {seek(0); setError(+e.target.value);}}>
        {[0,.001,.01,.1].map(v => <option key={v} value={v}>{100*v}%</option>)}
      </select></label>
    </div>
    <div className={styles.view}>
      <Sail frame={f} H={run.H} mass={mass} />
      <div>
        <div className={styles.value} style={{color:blue}}>Normal from start <strong>{f.turn.toFixed(1)}°</strong></div>
        <div className={styles.value} style={{color:rust}}>Marked tip from H <strong>{f.brace.toFixed(1)}°</strong></div>
        <svg viewBox="0 0 320 110" role="img" aria-label="Normal angle and marked tip angle over 24 seconds. The shaded band covers 85 to 95 degrees.">
          <rect x="37" y={chartY(95)} width="275" height="4.2" fill="#d2dcea" />
          {[0,90,180].map(a => <g key={a}>
            <path d={`M37 ${chartY(a)}h275`} stroke="#93a3ba" strokeWidth=".65" />
            <text x="32" y={chartY(a)+4} textAnchor="end" fontSize="12" fill="var(--muted)">{a}°</text>
          </g>)}
          {[0,6,12,18,24].map(t => <text key={t} x={chartX(t*hz)} y="105" textAnchor={t===24?'end':'middle'} fontSize="12" fill="var(--muted)">{t} s</text>)}
          <polyline points={run.normal} stroke={blue} strokeWidth="2" fill="none" />
          <polyline points={run.corner} stroke={rust} strokeWidth="2" strokeDasharray="5 2" fill="none" />
          <path d={`M${chartX(i)} 6v84`} stroke="var(--ink)" />
          <circle cx={chartX(i)} cy={chartY(f.turn)} r="3.5" fill={blue} />
          <circle cx={chartX(i)} cy={chartY(f.brace)} r="3.5" fill={rust} />
        </svg>
        <div className={styles.value}>Normal speed <strong>{f.speed.toFixed(2)}°/s</strong></div>
        <div className={styles.value}>Total at 85–95° <strong>≈ {run.dwell.toFixed(2)} s</strong></div>
      </div>
    </div>
    <div className={styles.time}>
      <button onClick={playing ? pause : play}>{playing ? 'Pause' : progress===1 ? 'Replay' : 'Play'}</button>
      <input aria-label="Elapsed time in seconds" type="range" min="0" max={duration} step={1/hz} value={i/hz} onChange={e => seek(+e.target.value/duration)} />
      <span>{(i/hz).toFixed(2)} s</span>
    </div>
    <div className={styles.jumps}>
      <button disabled={run.crossing<0} onClick={() => seek(run.crossing/last)}>Normal at 90°</button>
      <button disabled={run.reversal<0} onClick={() => seek(run.reversal/last)}>Tip at 90°</button>
      <button onClick={() => seek(0)}>Rewind</button>
    </div>
    <figcaption>The blue arrow comes out of the blue face, dashed when pointing away. Its tip is circled within 1° of a quarter turn. The guide ring’s near half has longer dashes. An apparent crossing in this oblique view need not be a real one: check the angle below the sail. The red dot marks the positive y tip; the square marks the direction of angular momentum H. Jump buttons pause at the first sample through 90° and dim if there’s no crossing in 24 seconds.</figcaption>
  </figure>;
}
