"use client";

import { useState } from "react";
import { recovery } from "./recovery";

const maxSpeed = 20;
const fullScale = recovery(maxSpeed, 0).reference;

function Pressure({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex flex-wrap justify-between gap-x-2">
        <span>{label}</span><strong>{Number(value.toFixed(2))} Pa</strong>
      </div>
      <div className="mt-1 h-3 bg-(--line)" aria-hidden="true">
        <div className="h-full" style={{ background: color, width: `${100 * value / fullScale}%` }} />
      </div>
    </div>
  );
}

export default function Tunnel() {
  const [speed, setSpeed] = useState(maxSpeed);
  const [percent, setPercent] = useState(50);
  const local = speed * percent / 100;
  const { reference, rise, cp } = recovery(speed, local);
  return (
    <figure>
      <div className="grid gap-x-8 sm:grid-cols-2">
        <label>
          Local speed: <strong>{local} m/s</strong>
          <input type="range" min={0} max={100} step={10} value={percent} disabled={!speed}
            aria-valuetext={`${local} metres per second`}
            onChange={event => setPercent(event.target.valueAsNumber)} />
        </label>
        <label>
          Tunnel speed: <strong>{speed} m/s</strong>
          <input type="range" min={0} max={maxSpeed} step={5} value={speed}
            aria-valuetext={`${speed} metres per second`}
            onChange={event => setSpeed(event.target.valueAsNumber)} />
        </label>
      </div>
      <div className="mt-2 grid gap-4">
        <Pressure label="Static pressure rise" value={rise} color="var(--blue)" />
        <Pressure label="Upstream dynamic pressure" value={reference} color="var(--ink)" />
        <output className="font-semibold">C<sub>p</sub> = {cp === null ? "0 / 0 (undefined)" : cp.toFixed(2)}</output>
      </div>
      <figcaption>Ideal flow at a density of 1.2 kg/m³. Changing the tunnel speed keeps the local speed at the same fraction of it. Both bars use a fixed scale from 0 to {fullScale} Pa.</figcaption>
    </figure>
  );
}
