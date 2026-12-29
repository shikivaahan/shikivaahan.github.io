"use client";

import { useState } from "react";
import { balance, referenceDrag } from "./budget";

function Work({ fixed, speed, drag, depth }: {
  fixed: "speed" | "force"; speed: number; drag: number; depth: number;
}) {
  const { wind, stress, power, hourly } = balance(speed, drag, depth, fixed);
  const reference = balance(speed, referenceDrag, depth, "speed");
  const color = fixed === "speed" ? "var(--blue)" : "#9a411c";
  const width = wind * 10;
  const height = stress * 110;
  return (
    <div>
      <strong style={{ color }}>{fixed === "speed" ? "Hold speed fixed" : "Hold driving force fixed"}</strong>
      <span className="sr-only">Wind {wind.toFixed(2)} m/s, stress {stress.toFixed(3)} N/m².</span>
      <svg viewBox="0 0 280 188" aria-hidden="true" className="w-full text-[13px]">
        <path d="M8 10V148H272" fill="none" stroke="var(--muted)" />
        <rect x="8" y={148 - height} width={width} height={height} fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.6" />
        <rect x="8" y={148 - 110 * reference.stress} width={10 * speed} height={110 * reference.stress} fill="none" stroke="var(--ink)" strokeDasharray="4 3" />
        <text x="14" y={140 - height} fill="currentColor">{stress.toFixed(3)} N/m²</text>
        <text x="8" y="170" fill="currentColor">{wind.toFixed(2)} m/s</text>
      </svg>
      <div style={{ color }}>{power.toFixed(3)} W/m² · {hourly.toPrecision(3)} K/h</div>
    </div>
  );
}

export default function DragWork() {
  const [drag, setDrag] = useState(0.008);
  const [speed, setSpeed] = useState(5);
  const [depth, setDepth] = useState(100);
  const reference = balance(speed, referenceDrag, depth, "speed");
  return (
    <figure>
      <label>Drag coefficient <strong>{drag.toFixed(5)}</strong>
        <input type="range" min="0.001" max="0.010" step="0.00025" value={drag} onChange={e => setDrag(e.target.valueAsNumber)} />
      </label>
      <div className="grid gap-5 min-[550px]:grid-cols-2">
        <Work fixed="speed" speed={speed} drag={drag} depth={depth} />
        <Work fixed="force" speed={speed} drag={drag} depth={depth} />
      </div>
      <div className="mt-5 grid gap-x-6 min-[550px]:grid-cols-2">
        <label>Reference wind <strong>{speed} m/s</strong>
          <input type="range" min="4" max="10" value={speed} onChange={e => setSpeed(e.target.valueAsNumber)} />
        </label>
        <label>Mixing depth <strong>{depth} m</strong>
          <input type="range" min="50" max="500" step="25" value={depth} onChange={e => setDepth(e.target.valueAsNumber)} />
        </label>
      </div>
      <figcaption>
        Width is wind speed, height is drag force per square metre. Area gives power per square metre on the same scale in both drawings. The dashed outline marks the reference at a drag coefficient of 0.005: {reference.power.toFixed(3)} W/m², or {reference.hourly.toPrecision(3)} K/h if all the power heats the layer.
      </figcaption>
    </figure>
  );
}
