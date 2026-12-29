"use client";

import { useMemo, useRef, useState, type PointerEvent } from "react";
import { usePlayback } from "../usePlayback";
import { transform } from "./endpoint";

const end = 2 * Math.PI;
const rust = "#9b411b";
const blue = "var(--blue)";

function number(value: number) {
  return Math.abs(value) < 1e-12 ? "0" : Number(value.toPrecision(4)).toString().replace("-", "−");
}

function complex({ x, y }: { x: number; y: number }) {
  return number(y) === "0" ? number(x) : `${number(x)} ${y < 0 ? "−" : "+"} ${number(Math.abs(y))}i`;
}

function trajectory(sigma: number, omega: number) {
  const model = transform(sigma, omega);
  // Fit the whole run once, so the plot doesn't chase the moving endpoint.
  let left = model.inverse?.x ?? 0, right = left;
  let low = model.inverse?.y ?? 0, high = low;
  const points = Array.from({ length: 321 }, (_, i) => {
    const p = model.integral(i * end / 320);
    left = Math.min(left, p.x);
    right = Math.max(right, p.x);
    low = Math.min(low, p.y);
    high = Math.max(high, p.y);
    return p;
  });
  const scale = 214 / Math.max(right - left, high - low);
  const X = (x: number) => 150 + (x - (left + right) / 2) * scale;
  const Y = (y: number) => 137 - (y - (low + high) / 2) * scale;
  const path = points.map(p => `${X(p.x)},${Y(p.y)}`).join(" ");
  return { ...model, X, Y, path, scale };
}

export default function Trace() {
  const ref = useRef<HTMLElement>(null);
  const { play, pause, playing, progress, seek } = usePlayback(ref, 8, { poster: 0.75 });
  const [[sigma, omega], setPoint] = useState([1, 1]);
  const { X, Y, path, scale, integral, inverse, arcFraction } = useMemo(() => trajectory(sigma, omega), [sigma, omega]);
  const sample = Math.round(progress * 200);
  const time = sample / 200 * end;
  const z = integral(time);
  const span = arcFraction(time, end);
  const status = sigma > 1 ? "Converges" : sigma < 1 ? "Grows without bound" : inverse ? "Circles the inverse" : "Grows linearly";

  function move(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = 300 * (event.clientX - box.left) / box.width;
    const y = 300 * (event.clientY - box.top) / box.height;
    const snap = (n: number) => Math.round(Math.min(2, Math.max(0, n)) * 20) / 20;
    setPoint([snap((x - 38) / 112), 2 * snap((246 - y) / 109) - 2]);
  }

  return (
    <figure ref={ref} data-animation="laplace-endpoint">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <strong>Drag the point s = {complex({ x: sigma, y: omega })}</strong>
          <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-88 touch-none cursor-crosshair select-none" role="img" aria-label="Parameter plane. The integral converges right of the vertical line at real part one. Use the sliders as an alternative to dragging."
            onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
            onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e); }}>
            <rect x="38" y="28" width="224" height="218" fill="white" />
            <rect x="150" y="28" width="112" height="218" fill="#dce7ff" />
            <path d="M38 28V246H262 M38 137H262" stroke="var(--muted)" fill="none" />
            <path d="M150 28V246" stroke={rust} strokeDasharray="4 3" />
            <g fill="var(--muted)" fontSize="13" textAnchor="middle">
              {[0, 1, 2].map(n => <text key={n} x={38 + n * 112} y="264">{n}</text>)}
              {[-2, -1, 0, 1, 2].map(n => <text key={n} x="22" y={142 - 54.5 * n}>{number(n)}</text>)}
              <text x="150" y="287">Real part</text><text x="72" y="18">Imaginary part</text>
              <text x="94" y="52">Diverges</text><text x="206" y="52" fill={blue}>Converges</text>
            </g>
            <path d="M144 131l12 12m0 -12l-12 12" stroke={rust} strokeWidth="2.5" />
            <circle cx={38 + sigma * 112} cy={137 - omega * 54.5} r="9" fill="none" stroke={blue} strokeWidth="3" />
          </svg>
          <div className="grid grid-cols-2 gap-5">
            <label>Real σ = {sigma.toFixed(2)}<input type="range" min="0" max="2" step="0.05" value={sigma} onChange={e => setPoint([e.target.valueAsNumber, omega])} /></label>
            <label>Imag. ω = {omega.toFixed(1)}<input type="range" min="-2" max="2" step="0.1" value={omega} onChange={e => setPoint([sigma, e.target.valueAsNumber])} /></label>
          </div>
        </div>
        <div>
          <strong>{status}</strong>
          <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-88" role="img" aria-label={`Integral ${complex(z)}. Inverse ${inverse ? complex(inverse) : "undefined"}. ${status}.`}>
            <path d={`M15 ${Y(0)}H282 M${X(0)} 17V262`} fill="none" stroke="#a3b0c6" />
            <g fontSize="13" fill="var(--muted)">
              <text x="280" y={Y(0) - 5}>Re</text><text x={X(0) + 6} y="17">Im</text>
              <path d="M25 279v8m0 -4h50m0 -4v8" stroke="currentColor" />
              <text x="83" y="288">{number(50 / scale)} units</text>
            </g>
            <polyline points={path} fill="none" stroke="#a6bce6" strokeWidth="2" />
            <polyline points={path} fill="none" pathLength="1" stroke={blue} strokeWidth="3" strokeDasharray={`${span} 1`} />
            {inverse && <line x1={X(z.x)} y1={Y(z.y)} x2={X(inverse.x)} y2={Y(inverse.y)} stroke={rust} strokeDasharray="4 3" strokeWidth="1.6" />}
            <circle cx={X(z.x)} cy={Y(z.y)} r="6" fill={blue} stroke="white" strokeWidth="1.5" />
            {inverse && <circle cx={X(inverse.x)} cy={Y(inverse.y)} r="8" fill="none" stroke={rust} strokeWidth="2.5" />}
          </svg>
          <div style={{ color: blue }}>Integral = {complex(z)}</div>
          <div style={{ color: rust }}>Inverse = {inverse ? complex(inverse) : "undefined"}</div>
          <div>Gap = {inverse ? number(Math.hypot(z.x - inverse.x, z.y - inverse.y)) : "undefined"}</div>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-4 border-t border-[var(--line)] pt-3">
        <button className="w-20 bg-[var(--blue)] text-white hover:underline" onClick={playing ? pause : play}>{playing ? "Pause" : progress === 1 ? "Replay" : "Play"}</button>
        <label className="flex flex-1 items-center gap-3"><span className="shrink-0">T = {(sample / 100).toFixed(2)}π</span>
          <input type="range" min="0" max="200" value={sample} aria-valuetext={`${(sample / 100).toFixed(2)} pi`} onChange={e => seek(e.target.valueAsNumber / 200)} />
        </label>
      </div>
      <div className="flex flex-wrap gap-x-5 text-[var(--blue)]">
        <button className="underline" onClick={() => setPoint([1, 1])}>Boundary: 1 + i</button>
        <button className="underline" onClick={() => setPoint([1.4, 1])}>Decay: 1.4 + i</button>
        <button className="underline" onClick={() => setPoint([0, 0])}>Growth: 0</button>
        <button className="underline" onClick={() => setPoint([1, 0])}>Pole: 1</button>
      </div>
      <figcaption>The cross marks the pole in the s-plane. In the output plane the blue dot traces the integral from zero, the ring marks the inverse and the dashed line measures their separation. Pale blue shows the rest of the run to 2π. The output scale adjusts when you change s, then stays fixed during playback.</figcaption>
    </figure>
  );
}
