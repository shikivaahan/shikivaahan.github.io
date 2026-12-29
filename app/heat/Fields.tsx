"use client";

import { useState } from "react";
import samples from "../../public/heat/samples.json";
import pulses from "../../public/heat/pulse.json";
import { evolve, modes, project, wave } from "./modes";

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
  const [k, setK] = useState(37);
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
    <figcaption>Each dot is one grid value. The strip underneath shows the same rod from above, with positive values in rust and negative ones in blue. Both rows use the same scale. At mode 39, change σ from 0.625 to 0.5. Does the sign still flip?</figcaption>
  </figure>;
}

export default function Fields() {
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(96);
  const sigma = run === 2 || run === 3 ? 0.625 : 0.6249999999999999;
  const u = evolve(samples[40][run < 3 ? run : 0], step, sigma, run === 4 ? -1 : 1);
  const t = (0.1 * step) / 256;
  const exact = u.map((_, j) =>
    j === 40
      ? 0
      : Math.exp(-(Math.PI ** 2) * t) * Math.sin((Math.PI * j) / 40) +
        0.5 *
          Math.exp(-9 * Math.PI ** 2 * t) *
          Math.sin((3 * Math.PI * j) / 40),
  );
  const { coeff, band, single, largest, leader } = project(u);
  const bandScale = Math.max(peak(band), largest);
  const energy = largest ** 2 / coeff.reduce((sum, a) => sum + a * a, 0);
  const scale = Math.max(1, peak(u));
  return (
    <figure>
      <label style={row}>
        Run
        <select value={run} onChange={(e) => setRun(Number(e.target.value))}>
          {runs.map((name, i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label style={{ display: "block", marginTop: 12 }}>
        Step {step} of 256 · t = {t.toFixed(5)}
        <input
          type="range"
          min={64}
          max={256}
          value={step}
          aria-label="Time step"
          onChange={(e) => setStep(Number(e.target.value))}
        />
      </label>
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
      <Rod values={band} scale={bandScale} name="Growing modes together" />
      <Rod values={single} scale={bandScale} name={`Mode ${modes[leader]} alone`} />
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
      <figcaption>
        Binary64 updates from saved initial samples. The field scale expands
        beyond ±1. The two rods share a separate scale so you can see the
        stripes even before they spoil the solution. Bars share a zero line
        and rescale to the largest absolute amplitude at each step.
        Try one arrow-key step, then compare the first
        two runs at step 256.
      </figcaption>
    </figure>
  );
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
