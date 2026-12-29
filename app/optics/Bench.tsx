"use client";

import { useState } from "react";
import { trace, type Profile } from "./model";
import css from "./Bench.module.css";

const px = (x: number) => 300 + 50 * x;
const position = (x: number) => `${px(x) / 6}%`;
const percent = (fraction: number) => `${Math.round(fraction * 100)}%`;
// Reserve headroom for focusing. Interpolate irradiance, not gamma-encoded grey.
const grey = (ratio: number) => `color(srgb-linear ${ratio/2} ${ratio/2} ${ratio/2})`;

export default function Bench() {
  const [profile, setProfile] = useState<Profile>("Ramp");
  const [strength, setStrength] = useState(0.4);
  const [vertical, setVertical] = useState(true);
  const { rays, heights, boundaries, bands, centre } = trace(profile, strength, vertical);
  const shadow = bands.map(b => `${grey(b.intensity)} ${position(b.left)} ${position(b.right)}`);
  const schlieren = boundaries.map(r => `${grey(2 * r.transmission)} ${position(r.x)}`);
  const probe = profile === "Bump" ? boundaries[2] : centre;
  const scale = profile === "Ramp" ? 23 : 76;
  const midpoint = (Math.min(...heights) + Math.max(...heights)) / 2;
  const points = rays.map(({ x }, i) => `${px(x)},${46 - scale * (heights[i] - midpoint)}`).join(" ");

  return <figure aria-label="Compare two simulated views of a transparent layer">
    <div className={css.settings}>
      <div className={css.pair} role="group" aria-label="Optical path profile">
        {(["Ramp", "Bump"] as const).map(name => <label key={name}>
          <input type="radio" name="profile" checked={profile === name} onChange={() => setProfile(name)} />{name}
        </label>)}
      </div>
      <div className={css.pair} role="group" aria-label="Knife edge orientation">
        {[true, false].map(v => <label key={String(v)}>
          <input type="radio" name="edge" checked={vertical === v} onChange={() => setVertical(v)} />{v ? "Vertical" : "Horizontal"} edge
        </label>)}
      </div>
    </div>
    <label>
      <span className={css.row}><b>Signed strength</b>{strength.toFixed(2)} mrad</span>
      <input type="range" min={-0.4} max={0.4} step={0.01} value={strength} aria-valuetext={`${strength.toFixed(2)} milliradians`} onChange={e => setStrength(e.target.valueAsNumber)} />
    </label>
    <div className={css.row}><b>Optical path</b><span>12 mm across</span></div>
    <svg className={css.drawing} viewBox="0 0 600 238" role="img" aria-label={`${profile} profile above the rays. Light travels down. Central ray shifts ${centre.screen.toFixed(2)} mm on the screen.`}>
      {[1, 3].map(i => <rect key={i} x={px(boundaries[i].x)} width={50 * (boundaries[i+1].x - boundaries[i].x)} height="122" fill="var(--line)" />)}
      <polyline points={points} fill="none" stroke="var(--ink)" strokeWidth="3" />
      <path d="M0 122H600" stroke="var(--ink)" strokeWidth="2" />
      {rays.map(({ x, screen, tilt }) => <g key={x}>
        <path d={`M${px(x)} 122V238`} stroke="var(--muted)" strokeDasharray="3 5" opacity=".4" />
        <path d={`M${px(x)} 90V122L${px(screen)} 238`} fill="none" stroke={tilt ? "var(--blue)" : "var(--muted)"} strokeWidth={x === probe.x ? 4 : 1.5} />
      </g>)}
    </svg>
    <div className={css.strip} style={{ background: `linear-gradient(to right in srgb-linear, ${shadow.join(",")})` }} />
    <div className={css.row}><b>Shadowgraph above</b><span>Centre: {percent(bands[2].intensity)} of reference</span></div>
    <div className={css.strip} style={{ background: `linear-gradient(to right in srgb-linear, ${schlieren.join(",")})` }} />
    <div className={css.row}><b>Schlieren above</b><span>Centre: {percent(2 * centre.transmission)} of reference</span></div>
    <div className={css.knife}>
      <svg viewBox="0 0 120 90" role="img" aria-label={`Square source image shifted across a ${vertical ? "vertical" : "horizontal"} knife edge`}>
        <rect y="9" width="120" height="72" fill="var(--line)" />
        <rect x={30 + probe.tilt * 60} y="15" width="60" height="60" fill="white" stroke="var(--blue)" strokeWidth="2" />
        <rect y={vertical ? 9 : 45} width={vertical ? 60 : 120} height={vertical ? 72 : 36} fill="var(--ink)" opacity=".85" />
      </svg>
      <span aria-live="polite">At the heavy ray ({probe.x} mm), the knife lets through <b>{percent(probe.transmission)}</b> of the source.</span>
    </div>
    <figcaption>Light travels down from the thin layer at the horizontal line. Grey columns mark the shoulders of the profile. The dashed lines show where the rays would go without it. Angles are exaggerated. The first strip sits at the ray endpoints; the second images the layer itself. Each undisturbed strip uses half the display’s linear intensity.</figcaption>
  </figure>;
}
