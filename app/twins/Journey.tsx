"use client";

import { useMemo, useState } from "react";
import { compile, east, translate, type Journey, type Slot } from "./model";
import styles from "./Journey.module.css";

const walk: Journey = [1, 4, 4, 6];
const names = ["x₀", "y₀", "x₁", "y₁"];
const pulses: Journey[] = [[1,0,0,0], [0,1,0,0], [0,0,1,0], [0,0,0,1]];
const slots = [0, 1, 2, 3] as const;

export default function JourneyLab() {
  const [north, setNorth] = useState(0);
  const [slot, setSlot] = useState<Slot>(1);
  const run = useMemo(() => compile(slot), [slot]);
  const args = translate(walk, north);
  const [x0, y0, x1, y1] = args;
  const actual = run(...args);
  const target = east(args);
  const x = (v: number) => 14 + 25 * v;
  const y = (v: number) => 264 - 25 * v;
  const color = actual === target ? "var(--blue)" : "#963c1a";
  return (
    <figure className={styles.lab} aria-label="Moving the same journey north">
      <div className={styles.pair}>
        <svg viewBox="0 0 305 288" role="img" aria-label={`From (${x0}, ${y0}) to (${x1}, ${y1}). Eastward change ${target}, program returns ${actual}.`}>
          {Array.from({length: 10}, (_, i) => (
            <path key={i} d={`M${x(i)} ${y(0)}V${y(9)} M${x(0)} ${y(i)}H${x(9)}`} stroke="var(--line)" />
          ))}
          <text x={x(0)} y="21">North</text>
          <text x={x(9)} y="282" textAnchor="end">East</text>
          <g stroke="var(--blue)" fill="var(--blue)" strokeWidth="2">
            <path d={`M${x(x0)} ${y(y0)}L${x(x1)} ${y(y1)}`} />
            <circle cx={x(x0)} cy={y(y0)} r="4" />
            <circle cx={x(x1)} cy={y(y1)} r="4" />
            <path d={`M${x(x0)} ${y(y0)}V${y(1)} M${x(x1)} ${y(y1)}V${y(1)}`} strokeDasharray="3 4" opacity=".6" />
          </g>
          <text x={x(x0)+10} y={y(y0)+7}>Start</text>
          <text x={x(x1)+10} y={y(y1)+4}>Finish</text>
          {[target, actual].map((length, i) => (
            <g key={i} transform={`translate(${x(x0)} ${y(2-i)})`} fill={i ? color : "var(--blue)"}>
              <path stroke="currentColor" style={{color: i ? color : "var(--blue)"}} strokeWidth="3" d={`M0 0h${length*25} M0 -5v10 M${length*25} -5v10`} />
              <text x={length*25+10} y="5">{i ? "Code" : "Model"} {length}</text>
            </g>
          ))}
        </svg>
        <div className={styles.controls}>
          <label>Shift north: {north} squares
            <input type="range" min="0" max="3" step="1" value={north} onChange={e => setNorth(e.target.valueAsNumber)} />
          </label>
          <div>Arguments in call order</div>
          <div className={styles.row}>
            {slots.map(i => <span key={i} data-picked={slot === i}>{names[i]} = {args[i]}</span>)}
          </div>
          <fieldset>
            <legend>First instruction: local.get {slot}</legend>
            <div className={styles.row}>
              {slots.map(i => <button key={i} type="button" aria-label={`Read slot ${i}, ${names[i]}`} aria-pressed={slot === i} onClick={() => setSlot(i)}>0{i}</button>)}
            </div>
          </fieldset>
          <div aria-live="polite">
            Model: {x1} − {x0} = {target}<br />
            <strong style={{color}}>WebAssembly: {args[slot]} − {x0} = {actual}</strong>
          </div>
        </div>
      </div>
      <div className={styles.probes}>
        <strong>Unit probes</strong>{names.map(name => <span key={name}>{name}</span>)}
        <span>Model</span>{pulses.map((p, i) => <span key={i}>{east(p)}</span>)}
        <span>Code</span>{pulses.map((p, i) => {
          const result = run(...p);
          return <span key={i} data-wrong={result !== east(p)}>{result}</span>;
        })}
      </div>
      <figcaption>Each column below the walk is a separate call. Only the named coordinate is 1; the other three are zero. Underlined results disagree with the model.</figcaption>
    </figure>
  );
}
