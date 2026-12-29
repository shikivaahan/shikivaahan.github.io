"use client";

import { useState } from "react";
import { critical, energyShare, links, patchWidth, section, tangent } from "./model";
import styles from "./Mechanisms.module.css";

const rust = "#993b19";
const signed = (n: number) => n < 0 ? `−${-n}` : n > 0 ? `+${n}` : "0";

export function Hinges() {
  const [load, setLoad] = useState(-8);
  const [scale, setScale] = useState(2);
  const [flip, setFlip] = useState(false);
  const offset = (flip ? -1 : 1) * scale * 16;
  return (
    <figure className={styles.diagram}>
      <div className={styles.row}>
        <label htmlFor="hinge-load">Load factor λ = {signed(load)}</label>
        <input id="hinge-load" type="range" min="-14" max="14" step="0.5" value={load} onChange={e => setLoad(Number(e.target.value))} />
      </div>
      <div className={styles.buttons}>
        {links.map(link => <button key={link.name} onClick={() => setLoad(critical(link))}>{link.name} at {signed(critical(link))}</button>)}
        <button onClick={() => setLoad(1)}>Reference (+1)</button>
      </div>
      <svg viewBox="0 0 400 306" role="img" aria-label={`Both links stand upright. Dashed mode previews lean ${flip ? "left" : "right"} at ${scale} times display scale. ${links.map(link => {
        const { force, stiffness } = tangent(link, load);
        return `${link.name}: ${signed(force)} kN upward, tangent stiffness ${stiffness} kN metres per radian.`;
      }).join(" ")}`}>
        {links.map((link, i) => {
          const { force, stiffness } = tangent(link, load);
          const arrow = 15 + 3 * Math.abs(force);
          const state = stiffness === 0 ? "Zero stiffness" : stiffness > 0 ? "Restoring" : "Overturning";
          return (
            <g key={link.name} transform={`translate(${100 + 200 * i} 0)`}>
              <text y="20">{link.name} · {Math.abs(force)} kN {force === 0 ? "" : force < 0 ? "down" : "up"}</text>
              {force !== 0 && <g transform={`translate(0 ${force < 0 ? 92 - arrow : 92}) scale(1 ${force < 0 ? 1 : -1})`}>
                <path d={`M0 0V${arrow - 5}`} stroke={rust} strokeWidth="3" />
                <path d={`M0 ${arrow}l-7 -12h14Z`} fill={rust} />
              </g>}
              <path d="M0 101V226" stroke="var(--ink)" strokeWidth="8" />
              <path d={`M0 226L${offset} 101`} stroke="var(--blue)" strokeDasharray="6 4" strokeWidth="3" />
              <circle cx={offset} cy="101" r="4" fill="var(--blue)" />
              <path d="M-33 241h66m-59 0-7 8m19-8-7 8m19-8-7 8m19-8-7 8m19-8-7 8" stroke="var(--muted)" strokeWidth="2" />
              <circle cy="226" r="15" fill="white" stroke="var(--ink)" strokeWidth="2" />
              <path d="M0 226a3 3 0 1 0 6 0a6 6 0 1 0-12 0a9 9 0 1 0 18 0" fill="none" stroke="var(--ink)" strokeWidth="2" />
              <text y="273">{signed(stiffness)} kN·m/rad</text>
              <text y="297" fontWeight="650" fill={stiffness <= 0 ? rust : "var(--ink)"}>{state}</text>
            </g>
          );
        })}
      </svg>
      <div className={styles.row}>
        <label htmlFor="hinge-scale">Mode drawing ×{scale}</label>
        <input id="hinge-scale" type="range" min="1" max="5" step="0.5" value={scale} onChange={e => setScale(Number(e.target.value))} />
      </div>
      <label className={styles.flip}><input type="checkbox" checked={flip} onChange={e => setFlip(e.target.checked)} /> Reverse the mode drawings</label>
      <figcaption>Black shows the upright equilibrium. Each dashed line previews a separate mode at its own critical load, even when the slider is elsewhere. The arrows and hinge stiffnesses follow the slider. At zero stiffness the linear restoring moment disappears.</figcaption>
    </figure>
  );
}

const x = (fraction: number) => 38 + 320 * fraction;
const samples = Array.from({ length: 101 }, (_, i) => i / 100);
const mode = samples.map(t => `${x(t)},${128 - 92 * section(t).displacement}`).join(" ");
const density = samples.map(t => `${x(t)},${268 - 42 * section(t).energyDensity}`).join(" ");
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;

export function Cantilever() {
  const [start, setStart] = useState(0);
  const a = start / 100;
  const b = a + patchWidth;
  const share = percent(energyShare(a));
  return (
    <figure className={styles.diagram}>
      <svg viewBox="0 0 400 305" role="img" aria-label={`Moving from clamp to tip, displacement rises and bending energy density falls. The selected fifth contains ${share} of the bending energy.`}>
        <rect x={x(a)} y="32" width={320 * patchWidth} height="236" fill="#d9e4fa" />
        <text x="38" y="21" textAnchor="start">Sideways displacement</text>
        <path d="M38 128H358" stroke="var(--muted)" strokeDasharray="4 4" />
        <polyline points={mode} stroke="var(--blue)" strokeWidth="4" fill="none" />
        <path d="M38 108v40m0-36-10 8m10 2-10 8m10 2-10 8m10 2-10 8" stroke="var(--ink)" strokeWidth="3" />
        <text x="38" y="172" textAnchor="start">Bending energy per unit length</text>
        <polygon points={`38,268 ${density}`} fill={rust} opacity=".15" />
        <clipPath id="selected-fifth"><rect x={x(a)} y="180" width={320 * patchWidth} height="88" /></clipPath>
        <polygon points={`38,268 ${density}`} fill={rust} clipPath="url(#selected-fifth)" />
        <polyline points={density} stroke={rust} strokeWidth="2.5" fill="none" />
        <path d="M38 268H358" stroke="var(--ink)" />
        <text x="38" y="292" textAnchor="start">Clamp</text>
        <text x="358" y="292" textAnchor="end">Free tip</text>
      </svg>
      <div className={styles.row}>
        <label htmlFor="patch-start">Strip: {start}–{start + 20}%</label>
        <input id="patch-start" type="range" min="0" max="80" value={start} onChange={e => setStart(Number(e.target.value))} />
      </div>
      <output htmlFor="patch-start">This strip moves by {percent(section(a).displacement)} to {percent(section(b).displacement)} of the tip motion and stores <strong>{share}</strong> of the bending energy.</output>
      <figcaption>Slide the shaded strip along the column. The dark area is its share of the whole area under the lower curve. Both plots use the same position along the undeformed column.</figcaption>
    </figure>
  );
}
