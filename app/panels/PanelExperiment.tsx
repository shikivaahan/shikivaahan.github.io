"use client";

import { useState } from "react";
import { incidence, kutta, pressure, section, solve, tangent } from "./model";

const meshes = [8, 16, 32, 64, 128].map(solve);
const rust = "#a24421";
const turn = 2 * Math.PI;
const x = (theta: number) => 30 + 250 * theta / turn;
const y = (cp: number) => 153 + 22 * cp;
const angles = Array.from({ length: 181 }, (_, i) => turn * i / 180);
const outline = angles.map(theta => {
  const point = section(theta);
  return `${150 + 64 * point.x},${45 - 64 * point.y}`;
}).join(" ");
const format = (value: number) => Math.abs(value) < 0.0005 ? "0.000" : value.toFixed(3);

export function Profile() {
  return <svg viewBox="0 0 300 81" className="w-full max-w-lg mx-auto" role="img" aria-label="A symmetric Joukowski section with a rounded nose at left and a cusp at the rightmost point, where the map derivative vanishes.">
    <polygon points={outline} fill="var(--wash)" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="278" cy="45" r="3" fill={rust} />
    <path d="M278 45V17H263" stroke={rust} fill="none" />
    <text x="258" y="21" fontSize="12" textAnchor="end" fill={rust}>Image of 0°</text>
  </svg>;
}

export default function PanelExperiment() {
  const [level, setLevel] = useState(0);
  const [percent, setPercent] = useState(0);
  const mesh = meshes[level];
  const spin = percent * kutta / 100;
  const { samples, lift } = pressure(mesh, spin);
  const rear = incidence + Math.asin(spin / 2);
  const curve = angles.map(theta => `${x(theta)},${y(1 - tangent(theta, spin) ** 2)}`).join(" ");
  return (
    <figure>
      <div className="grid gap-x-6 sm:grid-cols-2">
        <label>Source panels: {samples.length}
          <input type="range" min="0" max={meshes.length - 1} value={level} aria-valuetext={`${samples.length} panels`}
            onChange={event => setLevel(Number(event.target.value))} />
        </label>
        <label>Circulation: {percent}% of Kutta value
          <input type="range" min="0" max="150" step="10" value={percent} aria-valuetext={`${percent}% of Kutta value`}
            onChange={event => setPercent(Number(event.target.value))} />
        </label>
      </div>
      <div className="grid items-center gap-3 sm:grid-cols-2">
        <svg viewBox="0 0 300 222" className="w-full" role="img" aria-label={`Tangential velocities around the cylinder. Exact rear stagnation point at ${(rear * 360 / turn).toFixed(1)} degrees.`}>
          <g transform="translate(143 110)">
            <circle r="76" stroke="currentColor" fill="none" />
            {samples.map(({ theta, velocity }, i) => {
              const length = 19 * velocity;
              const tip = Math.sign(length) * Math.min(5, Math.abs(length));
              return <g key={i} transform={`rotate(${-theta * 360 / turn})`}>
                <path d="M71 0H81" stroke="var(--muted)" transform={`rotate(${180 / samples.length})`} />
                {i % (samples.length / 8) === 0 && <g stroke="var(--blue)" strokeWidth="2" fill="none">
                  <path d={`M76 0v${-length} M73 ${tip - length}L76 ${-length}L79 ${tip - length}`} />
                  <circle cx="76" r="2" fill="var(--blue)" />
                </g>}
              </g>;
            })}
            <circle cx={76 * Math.cos(rear)} cy={-76 * Math.sin(rear)} r="4" fill={rust} />
            <g fontSize="13" fill="currentColor" textAnchor="middle">
              <text y="-93">90°</text><text x="-104" y="4">180°</text><text y="104">270°</text><text x="101" y="4">0°</text>
              <text y="-10">Rear stop</text>
              <text y="13" fill={rust} fontSize="18">{(rear * 360 / turn).toFixed(1)}°</text>
            </g>
          </g>
        </svg>
        <svg viewBox="0 0 300 222" className="w-full" role="img" aria-label="Pressure coefficient by angle, panel midpoints against the exact cylinder curve. Lower pressure plots higher.">
          <g fontSize="12" fill="currentColor">
            {[-6, -4, -2, 0, 1].map(cp => <g key={cp}>
              <path d={`M30 ${y(cp)}H280`} stroke={cp === 0 ? 'var(--muted)' : 'var(--line)'} />
              <text x="23" y={y(cp) + 4} textAnchor="end">{cp}</text>
            </g>)}
            {[0, 90, 180, 270, 360].map(deg => <text key={deg} x={x(deg * turn / 360)} y="194" textAnchor="middle">{deg}°</text>)}
            <text x="155" y="217" textAnchor="middle">Pressure coefficient</text>
          </g>
          <polyline points={curve} stroke="currentColor" strokeWidth="1.5" fill="none" />
          {samples.map(({ theta, cp }, i) => <circle key={i} cx={x(theta)} cy={y(cp)} r={level < 3 ? 3.5 : 2} fill="var(--blue)" />)}
        </svg>
      </div>
      <div className="mt-4 grid grid-cols-[1fr_auto] gap-x-3 tabular-nums" aria-live="polite">
        <span>Normal error / wind speed (RMS)</span><strong>{(mesh.rms * 100).toFixed(2)}%</strong>
        <span>Panel lift coefficient</span><strong>{format(lift)}</strong>
        <span>Exact cylinder lift coefficient</span><strong>{format(-turn * spin)}</strong>
      </div>
      <figcaption>Ticks divide the circle into source panels. Blue arrows show the computed surface velocity at eight midpoints. The red dot marks where the exact flow stops on the downstream side. Blue pressure samples approach the black curve as you refine. Lower pressure plots higher.</figcaption>
    </figure>
  );
}
