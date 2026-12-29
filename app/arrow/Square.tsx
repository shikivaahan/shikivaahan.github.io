"use client";

import { useMemo, useRef, useState } from 'react';
import { usePlayback } from '../usePlayback';
import { energy, order, states, trajectory, update, type Rule, type Site } from './model';
import styles from './Square.module.css';

const positions = [[50, 42], [270, 42], [270, 202], [50, 202]];
const sites: Site[] = ['B', 'A', 'B', 'A'];
const signed = (value: number) => value > 0 ? `+${value}` : value < 0 ? `−${-value}` : '0';
const pair = (index: number) => states[index].map(s => s > 0 ? '+' : '−').join(' ');

export default function Square() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 8);
  const [bias, setBias] = useState(2);
  const [rule, setRule] = useState<Rule>('Incoming');
  const path = useMemo(() => trajectory(rule, bias), [rule, bias]);
  const time = clock.progress * order.length;
  const step = Math.floor(time);
  const current = path[step];
  const next = path[step + 1];
  const done = step === order.length;
  const turn = done ? 'Five turns' : `Turn ${step + 1} of ${order.length}`;
  const action = done ? 'Complete' : `${order[step]} ${next === current ? 'holds' : 'flips'}`;

  return (
    <figure ref={figure} data-animation="arrow-spin-square" className={styles.square}>
      <div className={styles.controls} role="group" aria-label="Update rule">
        {(['Energy', 'Incoming'] as const).map(option => (
          <button key={option} aria-pressed={rule === option} onClick={() => {
            setRule(option);
            clock.seek(0);
          }}>{option === 'Energy' ? 'Lower the energy' : 'Use incoming weight'}</button>
        ))}
      </div>
      <label className={styles.weights}>
        <span>A → B: {signed(1 + bias)}</span><span>B → A: {signed(1 - bias)}</span>
        <input type="range" min={-2} max={2} value={bias} aria-label="Transfer weight towards A to B"
          aria-valuetext={`A to B: ${1 + bias}, B to A: ${1 - bias}`}
          onChange={event => { setBias(Number(event.target.value)); clock.seek(0); }} />
      </label>
      <svg viewBox="0 0 320 244" role="img" aria-label={`Spin pair A, B: ${pair(current)}. Energy ${signed(energy(current, bias))}. ${turn}: ${action}.`}>
        {positions.map(([x, y], i) => {
          const j = (i + 1) % states.length;
          const [u, v] = positions[j];
          const forward = update(i, sites[i], rule, bias) === j;
          const enabled = forward || update(j, sites[i], rule, bias) === i;
          const active = forward ? current === i && next === j : current === j && next === i;
          const half = y === v ? 64 : 44;
          const angle = 90 * i + (forward ? 0 : 180);
          return (
            <g key={i} transform={`translate(${(x + u) / 2} ${(y + v) / 2}) rotate(${angle})`}
              stroke={active ? 'var(--blue)' : 'var(--muted)'} fill="none" strokeWidth={active ? 3 : 1.5}>
              <path d={`M${-half} 0 H${half}`} strokeDasharray={enabled ? undefined : '2 5'} />
              {enabled && <path d={`M${half - 9} -6 L${half} 0 l-9 6`} />}
              {active && <circle cx={half * (2 * (time - step) - 1)} r="5" fill="var(--blue)" />}
            </g>
          );
        })}
        {positions.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`} fill={current === i ? 'white' : 'var(--ink)'}>
            {current === i && <rect x="-39" y="-30" width="78" height="60" rx="3" fill="var(--blue)" />}
            <text y="-3" fontSize="23" fontWeight="600">{pair(i)}</text>
            <text y="19" fontSize="15">E = {signed(energy(i, bias))}</text>
          </g>
        ))}
        <text x="160" y="99" fontSize="14" fill="var(--muted)">{turn}</text>
        <text x="160" y="125" fontSize="20" fontWeight="600" fill="var(--blue)">{action}</text>
        <text x="160" y="149" fontSize="15" fill="var(--ink)">{done ? `E = ${signed(energy(current, bias))}` : `E: ${signed(energy(current, bias))} → ${signed(energy(next, bias))}`}</text>
      </svg>
      <div className={styles.controls}>
        <button onClick={clock.playing ? clock.pause : clock.play}>{clock.playing ? 'Pause' : done ? 'Replay' : 'Play'}</button>
        <button disabled={done} onClick={() => clock.seek((step + 1) / order.length)}>Step</button>
        <button onClick={() => clock.seek(0)}>Reset turns</button>
      </div>
      <figcaption>Read A first, B second. Blue marks the current pair. Each arrow shows an allowed flip; a dotted line means neither direction is allowed. B takes the first turn, then A, in alternation. Changing the weights or the rule starts again at (+, −).</figcaption>
    </figure>
  );
}
