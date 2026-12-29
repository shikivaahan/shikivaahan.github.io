"use client";

import { useState } from "react";
import { equilibrium } from "./model";
import styles from "./Balance.module.css";

const x = (s: number) => 42 + 84 * s;
const y = (force: number) => 220 - 188 * force;
const show = (value: number) => value < 0.001 ? value.toExponential(3) : value.toFixed(4);

function repulsion(epsilon: number) {
  // Geometric spacing resolves both arms down to subpixel distances from the axes.
  const steps = Math.ceil(Math.log(4 / epsilon) * 10);
  let path = `M${x(epsilon)} ${y(1)}`;
  for (let i = 1; i <= steps; i++) {
    const s = epsilon * (4 / epsilon) ** (i / steps);
    path += `L${x(s)} ${y(epsilon / s)}`;
  }
  return path;
}

export default function Balance() {
  const [b, setB] = useState(2);
  const [power, setPower] = useState(0);
  const epsilon = 10 ** power;
  const { slack, multiplier } = equilibrium(b, epsilon);
  const left = Math.max(0, -b);
  const right = Math.min(4, 5 - b);
  return (
    <figure className={styles.balance}>
      <label>Wall offset b = {b}
        <input type="range" min="-2" max="2" step="0.25" value={b} onChange={e => setB(e.target.valueAsNumber)} />
      </label>
      <label><span>Barrier ε = 10<sup>{power}</sup></span>
        <input type="range" min="-18" max="0" value={power} aria-valuetext={`10 to the power ${power}`} onChange={e => setPower(e.target.valueAsNumber)} />
      </label>
      <svg viewBox="0 0 392 255" role="img" aria-label={`The rising spring force meets the falling barrier force at slack ${show(slack)} and multiplier ${show(multiplier)}. At fixed slack one, the barrier force is ${epsilon.toExponential(0)}.`}>
        <text x="42" y="19">Force in the slack coordinate</text>
        {[0, 0.5, 1].map(f => <g key={f}>
          <path d={`M42 ${y(f)}H378`} stroke={f ? 'var(--line)' : 'var(--ink)'} />
          <text x="32" y={y(f) + 5} textAnchor="end">{f}</text>
        </g>)}
        {[0, 1, 2, 3, 4].map(s => <g key={s}>
          <path d={`M${x(s)} 32V220`} stroke={s ? 'var(--line)' : 'var(--ink)'} />
          <text x={x(s)} y="243" textAnchor="middle">{s}</text>
        </g>)}
        <text x="335" y="243" textAnchor="middle">Slack</text>
        <rect x="42" y={y(multiplier)} width={84 * slack} height={188 * multiplier} fill="var(--blue)" opacity=".12" />
        <path d={`M42 ${y(multiplier)}H${x(slack)}V220`} stroke="var(--muted)" strokeDasharray="4 3" fill="none" />
        <path d={`M${x(left)} ${y((b + left) / 5)}L${x(right)} ${y((b + right) / 5)}`} stroke="var(--ink)" strokeWidth="2.5" />
        <path d={repulsion(epsilon)} stroke="var(--blue)" strokeWidth="2.5" fill="none" />
        <circle cx={x(1)} cy={y(epsilon)} r="6" stroke="var(--blue)" strokeWidth="2" fill="white" />
        <circle cx={x(slack)} cy={y(multiplier)} r="6" fill="var(--ink)" stroke="white" strokeWidth="1.5" />
      </svg>
      <div className={styles.values} aria-live="polite">
        <span>Slack s = {show(slack)}</span>
        <span>Multiplier λ = {show(multiplier)}</span>
      </div>
      <figcaption>The open circle samples the blue barrier curve at a fixed slack of 1. The solid dot follows its intersection with the spring line. The shaded rectangle has area ε. At very small ε one or both sides become too thin to see.</figcaption>
    </figure>
  );
}
