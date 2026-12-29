"use client";

import { memo, useMemo, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import styles from "./Fields.module.css";
import samples from "../../public/heat/samples.json";
import pulses from "../../public/heat/pulse.json";
import { bandShare, envelope, evolve, modes, project, wave } from "./modes";

const accent = "#a24421";
const blue = "var(--blue)";
const size = (v: number) =>
  Math.abs(v) >= 100 || (v !== 0 && Math.abs(v) < 0.001)
    ? v.toExponential(2)
    : v.toFixed(4);
const peak = (a: number[]) => Math.max(...a.map(Math.abs));
const row = {
  display: "flex",
  flexWrap: "wrap",
  gap: "8px 16px",
  alignItems: "center",
} as const;

function Profile({
  field,
  reference,
  name,
  low,
  high,
}: {
  field: number[];
  reference: number[];
  name: string;
  low: number;
  high: number;
}) {
  const y = (u: number) => (160 * (high - u)) / (high - low);
  const line = (a: number[]) =>
    a
      .map(
        (u, j) =>
          `${j === 0 ? "M" : "L"}${((400 * j) / (a.length - 1)).toFixed(2)} ${y(u).toFixed(2)}`,
      )
      .join(" ");
  return (
    <div style={{ marginBlock: 16 }}>
      <div style={row}>
        <strong style={{ color: blue }}>Numerical</strong>
        <span style={{ color: accent }}>Dashed: {name}</span>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "auto 1fr",
          gap: 8,
          marginTop: 8,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            textAlign: "right",
          }}
        >
          <span>{size(high)}</span>
          <span>{(high + low) / 2 === 0 ? "0" : size((high + low) / 2)}</span>
          <span>{low === 0 ? "0" : size(low)}</span>
        </div>
        <svg
          viewBox="0 -10 400 180"
          preserveAspectRatio="none"
          width="100%"
          height="190"
          role="img"
          aria-label={`Temperature from x zero to one, numerical versus ${name}. Maximum difference ${size(peak(field.map((u, j) => u - reference[j])))}`}
        >
          {[0, 80, 160].map((h) => (
            <path key={h} d={`M0 ${h}h400`} stroke="#c1cbd5" />
          ))}
          <path
            d={line(field)}
            stroke={blue}
            strokeWidth="2"
            strokeLinejoin="round"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={line(reference)}
            stroke={accent}
            strokeWidth="2"
            strokeDasharray="5 4"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div />
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>0</span>
          <span>Position x</span>
          <span>1</span>
        </div>
      </div>
    </div>
  );
}

const runs = [
  "Console",
  "Re-evaluated sines",
  "Scalar angles",
  "Literal ratio",
  "Left neighbour first",
];

function Rod({ values, scale, name }: { values: number[]; scale: number; name: string }) {
  return <div style={{ marginBlock: 14 }}>
    <div style={{ ...row, justifyContent: "space-between" }}>
      <strong>{name}</strong>
      <span>Max |value|: {size(peak(values))}</span>
    </div>
    <svg width="100%" height="88" viewBox="0 -42 410 88" preserveAspectRatio="none" role="img"
      aria-label={`${name}. Signed values along the rod. Maximum magnitude ${size(peak(values))}.`}>
      <path d="M5 0H405" stroke="var(--muted)" vectorEffect="non-scaling-stroke" />
      {values.map((v,j) => {
        const y = -34 * v / scale;
        const color = v < 0 ? blue : accent;
        return <g key={j}>
          <rect x={10*j} y="36" width="10" height="10" fill={color} fillOpacity={Math.abs(v)/scale} />
          <path d={`M${10*j+5} 0V${y}`} stroke={color} vectorEffect="non-scaling-stroke" />
          <path d={`M${10*j+5} ${y}h.01`} stroke={Math.abs(y) < .001 ? "var(--muted)" : color} strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </g>;
      })}
    </svg>
  </div>;
}

export function Stencil() {
  const [k, setK] = useState(39);
  const [sigma, setSigma] = useState(.625);
  const { gain, nodes } = wave(k, sigma);
  const next = nodes.map(v => gain*v);
  return <figure>
    <div style={{ ...row, justifyContent: "space-between" }}>
      <strong>One step on the rod</strong>
      <label style={row}>σ
        <select value={sigma} onChange={e => setSigma(+e.target.value)}>
          {[.4,.5,.625].map(v => <option value={v} key={v}>{v}</option>)}
        </select>
      </label>
    </div>
    <label>Mode k = {k}
      <input type="range" min="1" max="39" value={k} onChange={e => setK(+e.target.value)} />
    </label>
    <Rod values={nodes} scale={1.5} name="Before" />
    <Rod values={next} scale={1.5} name="After" />
    <strong>G = {gain.toFixed(5)}</strong> · {gain === 0 ? "The wave vanishes." :
      `${gain < 0 ? "Signs flip" : "Signs stay the same"} and the amplitude ${Math.abs(gain) > 1 ? "grows" : "shrinks"}.`}
    <div className={styles.traces}>
      <strong>σ</strong><strong>Amplitude · steps 0–8</strong><strong>At 8</strong>
      {[.4, .5, .625].map(ratio => {
        const g = wave(k, ratio).gain;
        const max = Math.max(1, g ** 8);
        return <div key={ratio} className={styles.trace} data-selected={sigma === ratio}>
          <span>{ratio}</span>
          <svg viewBox="0 -30 180 60" height="60" width="100%" preserveAspectRatio="none"
            role="img" aria-label={`Starting at one, multiply by ${g.toFixed(5)} each step.`}>
            <path d="M0 0H180" stroke="var(--muted)" />
            {Array.from({length:9}, (_, n) => {
              const a = g ** n;
              return <path key={n} d={`M${10 + 20*n} 0V${-27*a/max}`}
                stroke={a < 0 ? blue : accent} strokeWidth="10" />;
            })}
          </svg>
          <span>{size(g ** 8)}</span>
        </div>;
      })}
    </div>
    <figcaption>Each dot is one grid value. Both rods use the same scale. Rust is positive, blue negative. Below them, each sequence starts at one and uses its own fixed vertical scale. Compare the first and last bar within a row. These are equal step counts, not equal elapsed times.</figcaption>
  </figure>;
}

export default function Fields() {
  const figure = useRef<HTMLElement>(null);
  const [run, setRun] = useState(0);
  const [smooth, setSmooth] = useState(false);
  const player = usePlayback(figure, 48, { poster: (96 - 64) / 192 });
  const step = 64 + Math.round(192 * player.progress);
  const seek = (n: number) => player.seek((n - 64) / 192);
  return (
    <figure ref={figure} data-animation="heat-modes" className={styles.replay}>
      <div style={{ ...row, justifyContent: "space-between" }}>
        <label style={row}>
          Run
          <select value={run} onChange={e => { seek(step); setRun(+e.target.value); }}>
            {runs.map((name, i) => <option key={name} value={i}>{name}</option>)}
          </select>
        </label>
        <label>
          <input type="checkbox" checked={smooth} onChange={e => setSmooth(e.target.checked)} /> Show envelopes
        </label>
      </div>
      <div className={`${styles.controls} ${styles.transport}`}>
        <button type="button" onClick={player.playing ? player.pause : player.play}>
          {player.playing ? "Pause" : step === 256 ? "Replay" : "Play"}
        </button>
        <button type="button" disabled={step === 64} onClick={() => seek(step-1)}>−1 step</button>
        <button type="button" disabled={step === 256} onClick={() => seek(step+1)}>+1 step</button>
        <span>Step {step} · t = {(step / 2560).toFixed(5)}</span>
        <input type="range" min={64} max={256} value={step} aria-label="Time step"
          onChange={e => seek(+e.target.value)} />
      </div>
      <div className={styles.controls}>
        <span>Jump to</span>
        {[64, 86, 96, 121, 256].map(n => <button type="button" key={n}
          aria-label={`Jump to step ${n}`} onClick={() => seek(n)}>{n}</button>)}
      </div>
      <Snapshot run={run} step={step} smooth={smooth} />
      <figcaption>
        Play advances four binary64 steps per second, starting at 64 on first play.
        The temperature scale expands beyond ±1. The rods share a separate
        scale, and the signed bars rescale to the largest amplitude at each step.
        Show envelopes removes the alternating signs in space and time from
        the two rods only. Try stepping once with it on, then once with it off.
      </figcaption>
    </figure>
  );
}

const Snapshot = memo(function Snapshot({ run, step, smooth }: {
  run: number; step: number; smooth: boolean;
}) {
  const history = useMemo(() => {
    const sigma = run === 2 || run === 3 ? 0.625 : 0.6249999999999999;
    const side = run === 4 ? -1 : 1;
    let field = evolve(samples[40][run < 3 ? run : 0], 64, sigma, side);
    const frames = [{ field, ...project(field) }];
    for (let n = 65; n <= 256; n++) {
      field = evolve(field, 1, sigma, side);
      frames.push({ field, ...project(field) });
    }
    return frames;
  }, [run]);
  const { field: u, coeff, band, single, largest, leader } = history[step - 64];
  const t = (0.1 * step) / 256;
  const exact = u.map((_, j) =>
    j === 40
      ? 0
      : Math.exp(-(Math.PI ** 2) * t) * Math.sin((Math.PI * j) / 40) +
        0.5 *
          Math.exp(-9 * Math.PI ** 2 * t) *
          Math.sin((3 * Math.PI * j) / 40),
  );
  const bandScale = Math.max(peak(band), largest);
  const energy = bandShare(coeff, leader);
  const scale = Math.max(1, peak(u));
  return (
    <>
      <Profile
        field={u}
        reference={exact}
        low={-scale}
        high={scale}
        name="exact PDE"
      />
      <p>
        Maximum error:{" "}
        <strong>{size(peak(u.map((v, j) => v - exact[j])))}</strong>
      </p>
      <Rod values={smooth ? envelope(band, step) : band} scale={bandScale}
        name={smooth ? "Combined envelope" : "Growing modes together"} />
      <Rod values={smooth ? envelope(single, step) : single} scale={bandScale}
        name={`Mode ${modes[leader]} ${smooth ? "envelope" : "alone"}`} />
      <strong>Signed amplitudes by mode k</strong>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(11, 1fr)",
          marginTop: 8,
        }}
      >
        {coeff.map((a, i) => (
          <div
            key={i}
            style={{
              textAlign: "center",
              color: i === leader ? accent : "var(--ink)",
            }}
          >
            <div style={{ position: "relative", height: 108 }}>
              <div
                style={{
                  position: "absolute",
                  width: "100%",
                  borderTop: "1px solid #8794a2",
                  top: "50%",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: "23%",
                  width: "54%",
                  height: `${(50 * Math.abs(a)) / largest}%`,
                  bottom: a > 0 ? "50%" : undefined,
                  top: a < 0 ? "50%" : undefined,
                  background: i === leader ? accent : blue,
                }}
              />
            </div>
            {modes[i]}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 12 }}>
        <strong style={{ color: accent }}>k = {modes[leader]}</strong> ·
        amplitude {size(coeff[leader])} · {(100 * energy).toFixed(1)}% of
        unstable energy
      </div>
      <Shares history={history} step={step} />
    </>
  );
});

function Shares({ history, step }: { history: { coeff: number[] }[]; step: number }) {
  const paths = useMemo(() => [37, 38, 39].map(k =>
    history.map(({coeff}, i) =>
      `${i ? "L" : "M"}${i} ${(100 - 100 * bandShare(coeff, k - 29)).toFixed(3)}`
    ).join("")
  ), [history]);
  const colors = [blue, "var(--ink)", accent];
  const x = step - 64;
  return <div className={styles.shares}>
    <strong>Share of unstable energy</strong>
    <div style={row}>
      {paths.map((_, i) => <span key={i} style={{color:colors[i]}}>
        k = {37+i}: {(100 * bandShare(history[x].coeff, i+8)).toFixed(1)}%
      </span>)}
    </div>
    <div className={styles.plot}>
      <div><span>100%</span><span>50%</span><span>0%</span></div>
      <svg width="100%" height="120" viewBox="0 -6 192 112" preserveAspectRatio="none"
        role="img" aria-label="Energy shares of modes 37, 38 and 39 from step 64 to 256. Vertical line marks the current step.">
        <path d="M0 0H192M0 50H192M0 100H192" stroke="var(--line)" />
        {paths.map((d, i) => <path key={i} d={d} stroke={colors[i]} fill="none"
          strokeWidth="2" strokeDasharray={i === 1 ? "5 3" : undefined} vectorEffect="non-scaling-stroke" />)}
        <path d={`M${x} 0V100`} stroke="var(--ink)" vectorEffect="non-scaling-stroke" />
        {colors.map((color, i) => {
          const y = 100 - 100 * bandShare(history[x].coeff, i+8);
          return <path key={i} d={`M${x} ${y}h.01`} stroke={color}
            strokeLinecap="round" strokeWidth="8" vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
      <div style={{ gridColumn: 2, flexDirection: "row" }}>
        <span>64</span><span>Step</span><span>256</span>
      </div>
    </div>
  </div>;
}

const schemes = {
  limit: "Forward Euler · 400",
  safe: "Forward Euler · 500",
  tiny: "Forward Euler · 20,000",
  backward: "Backward Euler · 4",
  crank: "Crank–Nicolson · 4",
  startup: "Two halves + three full",
  grid: "Exact in time",
};

export function Pulse() {
  const [method, setMethod] = useState<keyof typeof schemes>("limit");
  const [edge, setEdge] = useState(0);
  const [ref, setRef] = useState<"grid" | "continuum">("grid");
  const data = pulses[edge];
  const field = data[method];
  const reference = data[ref];
  return (
    <figure>
      <div style={row}>
        <label>
          Method · steps
          <br />
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as keyof typeof schemes)}
          >
            {Object.entries(schemes).map(([key, name]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Jump nodes
          <br />
          <select
            value={edge}
            onChange={(e) => setEdge(Number(e.target.value))}
          >
            <option value={0}>Full weight</option>
            <option value={1}>Half weight</option>
          </select>
        </label>
        <label>
          Compare with
          <br />
          <select
            value={ref}
            onChange={(e) => setRef(e.target.value as typeof ref)}
          >
            <option value="grid">Grid, exact in time</option>
            <option value="continuum">Continuous PDE</option>
          </select>
        </label>
      </div>
      <Profile
        field={field}
        reference={reference}
        low={0}
        high={0.8}
        name={ref === "grid" ? "grid, exact in time" : "continuous PDE"}
      />
      <div style={row}>
        <span>
          Centre: <strong>{size(field[50])}</strong>
        </span>
        <span>
          Maximum difference:{" "}
          <strong>{size(peak(field.map((v, j) => v - reference[j])))}</strong>
        </span>
      </div>
      <figcaption>
        Temperature after 0.02 time units on 100 intervals. Switch the two jump
        nodes from 1 to ½. The grid reference changes with them; the continuous
        solution does not.
      </figcaption>
    </figure>
  );
}
