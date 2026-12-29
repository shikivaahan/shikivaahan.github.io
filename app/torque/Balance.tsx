'use client';

import { useState } from 'react';
import { panel, type Cut } from './panel';
import styles from './Balance.module.css';

const choices = [['none', 'Full panel'], ['parallel', 'Remove drag component'], ['factor', 'Zero common factor']] as const;

export default function Balance() {
  const [cut, setCut] = useState<Cut>('parallel');
  const [angle, setAngle] = useState(45);
  const [air, setAir] = useState(400);
  const [arm, setArm] = useState(0.2);
  const { fx, fy, power, moment } = panel(angle, air, arm, cut);
  const length = 4 * Math.hypot(fx, fy);
  const direction = Math.atan2(-fy, fx) * 180 / Math.PI;
  const head = Math.min(9, length * 0.6);
  const rise = air * 0.04;
  return (
    <figure className={styles.balance}>
      <fieldset>
        <legend>Which force reaches the spacecraft?</legend>
        {choices.map(([value, label]) => (
          <label key={value}><input type="radio" name="force" checked={cut === value} onChange={() => setCut(value)} /> {label}</label>
        ))}
      </fieldset>
      <div className={styles.scene}>
        <svg viewBox="0 0 350 260" role="img" aria-label={`Velocity triangle above a panel tilted ${angle} degrees from face-on. Force components and moment given below.`}>
          <text x="24" y="17" fill="var(--blue)" fontSize="14">Spacecraft velocity</text>
          <path d="M24 50h300" stroke="var(--muted)" strokeDasharray="4 3" strokeWidth="2" />
          <path d="M315 46l9 4-9 4" fill="var(--muted)" />
          <path d={`M324 50v${-rise}`} stroke="#a13b19" strokeWidth="3" />
          <g transform={`translate(24 50) rotate(${-Math.atan2(rise, 300) * 180 / Math.PI})`} fill="var(--blue)">
            <path d={`M0 0H${Math.hypot(rise, 300) - 6}`} stroke="currentColor" color="var(--blue)" strokeWidth="2.5" />
            <path transform={`translate(${Math.hypot(rise, 300)} 0)`} d="M0 0l-10 -4v8z" />
          </g>
          <text x="24" y="70" fontSize="14" fill="var(--muted)">Through air · 7,500 m/s</text>
          <text x="325" y="70" textAnchor="end" fill="#a13b19" fontSize="14">Air · {air} m/s</text>
          <g transform="translate(205 166)">
            <path d="M-185 0H124" stroke="var(--muted)" strokeDasharray="4 5" />
            <g transform={`rotate(${-angle})`}>
              <path d="M0 -76V76" stroke="var(--ink)" strokeWidth="7" />
              <path d="M4 -76V76" stroke="#8294b0" strokeWidth="2" />
              <path d="M0 0H72m-8 -4 8 4-8 4" fill="none" stroke="var(--ink)" strokeWidth="2" />
              <circle cy={152 * arm} r="7" fill="white" stroke="var(--ink)" strokeWidth="3" />
            </g>
            <path d={`M0 0h${4 * fx}v${-4 * fy}`} fill="none" stroke="#a13b19" strokeDasharray="3 3" />
            {length > 0 && <g transform={`rotate(${direction})`}>
              <path d={`M0 0H${length - head}`} stroke="#a13b19" strokeWidth="4" />
              <path d={`M${length} 0l${-head} ${-head * 0.6}v${head * 1.2}Z`} fill="#a13b19" />
            </g>}
            <circle r="3.5" fill="#a13b19" />
          </g>
          <path d="M20 229v7m0 -3h40m0 -4v7" stroke="#a13b19" strokeWidth="2" />
          <text x="20" y="253" fontSize="14" fill="#a13b19">10 µN</text>
        </svg>
        <dl aria-live="polite">
          <dt>Along motion through air</dt><dd>{fx.toFixed(2)} µN</dd>
          <dt>Across it</dt><dd>{fy.toFixed(2)} µN</dd>
          <dt>Orbital power</dt><dd>{power.toFixed(3)} mW</dd>
          <dt>Turning moment</dt><dd>{moment.toFixed(3)} µN m</dd>
        </dl>
      </div>
      <label>Normal tilt: {angle}°<input type="range" min="-60" max="60" step="5" value={angle} onChange={e => setAngle(e.target.valueAsNumber)} /></label>
      <div className={styles.options}>
        <label><input type="checkbox" checked={air !== 0} onChange={e => setAir(e.target.checked ? 400 : 0)} /> Moving air</label>
        <label><input type="checkbox" checked={arm !== 0} onChange={e => setArm(e.target.checked ? 0.2 : 0)} /> Offset by 20 cm</label>
      </div>
      <figcaption>Top: add the vertical air velocity to the dashed relative velocity to get the blue arrow. Below: the black arrow is the panel normal. The rust force acts at the centre of the panel. The open circle marks the centre of mass. Positive moments turn anticlockwise.</figcaption>
    </figure>
  );
}
