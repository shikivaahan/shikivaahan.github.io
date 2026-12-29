"use client";
import { useState } from "react";

// Each tick is two independent half-steps. Start with the all-right path.
function distribution(n: number) {
  const h = Math.sqrt(2 / n);
  let mass = 4 ** -n;
  return Array.from({ length: 2 * n + 1 }, (_, k) => {
    const point = { x: (n - k) * h, mass };
    mass *= (2 * n - k) / (k + 1);
    return point;
  });
}
const walks = [2, 8, 32, 128].map((n) => ({ n, points: distribution(n) }));
const position = (x: number) => 160 + 28 * x;
const gaussian = Array.from({ length: 201 }, (_, i) => {
  const x = i / 20 - 5;
  return `${position(x)},${147 - 245 * Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)}`;
}).join(" ");

export default function Walk() {
  const [index, setIndex] = useState(0);
  const { n, points } = walks[index];
  const h = Math.sqrt(2 / n);
  const tail = points.reduce((sum, p) => p.x >= 4 ? sum + p.mass : sum, 0);
  return <figure>
    <label>Steps in one second
      <select className="ml-2" value={index} onChange={e => setIndex(+e.target.value)}>
        {walks.map(({ n }, i) => <option key={n} value={i}>{n}</option>)}
      </select>
    </label>
    <svg viewBox="0 0 320 188" className="my-3 w-full" role="img" aria-label={`Distribution after one second. Furthest possible arrival: ${n*h} metres. Detector starts at four metres.`}>
      <rect x="272" y="26" width="28" height="121" fill="#a24421" opacity=".12" />
      <text x="272" y="18" textAnchor="middle" fill="#913819">Detector</text>
      <path d="M272 24V147M20 147H300" fill="none" stroke="#913819" />
      {points.map(({ x, mass }) => Math.abs(x) <= 5 && <path key={x} stroke={x >= 4 ? '#a24421' : '#214eb0'} strokeWidth={Math.min(5, 20*h)} d={`M${position(x)} 147v${-245*mass/h}`} />)}
      <polyline points={gaussian} fill="none" stroke="#182535" strokeWidth="1.8" />
      {[-4,-2,0,2,4].map(x => <text key={x} x={position(x)} y="164" textAnchor="middle">{x}</text>)}
      <text x="160" y="184" textAnchor="middle">Displacement from source (m)</text>
    </svg>
    <div>Furthest path: {n} × {h} m = <strong>{n*h} m</strong></div>
    <div>At or beyond +4 m per million packets, on average:</div>
    <strong>Walk: {(tail * 1e6).toFixed(2)} · Diffusion: 31.67</strong>
    <figcaption>One second after release. Each stem shows the probability at a site divided by the spacing, on the same scale as the smooth diffusion density (per metre). The detector extends beyond the plot. The readout counts even the tails too small to see.</figcaption>
  </figure>;
}
