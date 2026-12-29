"use client";

import { useState } from "react";

// Work per unit spacecraft mass on a frozen circle, A/m = 1 m²/kg.
const light = (4 * (1361 / 299792458) * 6378136.3 * 2) / (3 * Math.sqrt(3));
const dragPerUnitDensity = 2 * 2.2 * 3.986004418e14 * 1e-14;
const lobe = Array.from({ length: 91 }, (_, i) =>
  `${2 * i},${(69 - 58 * Math.sin((i * Math.PI) / 90)).toFixed(2)}`,
).join(" ");
const signed = (value: number) =>
  `${value < 0 ? "−" : "+"}${Math.abs(value).toFixed(2)}`;
const x = (work: number) => 200 + work * 4.5;

export default function SailBudget() {
  const [both, setBoth] = useState(true);
  const [density, setDensity] = useState(3);
  const drag = density * dragPerUnitDensity * (both ? 1 : 0.5);
  const net = light - drag;
  const low = net - 0.1 * drag;
  const high = net + 0.1 * drag;
  const verdict = low > 0 ? "Gain" : high < 0 ? "Loss" : "Sign uncertain";

  return (
    <figure>
      <div className="font-medium">Area facing the oncoming air</div>
      <svg
        viewBox="0 0 400 104"
        className="w-full"
        role="img"
        aria-label={`Starting edge-on, the sail presents its front and then its back to the flow. The model counts ${both ? "both peaks" : "only the first peak"}.`}
      >
        <path d="M20 69H380" stroke="#687485" />
        <g stroke="#a24421" strokeWidth="2" fill="#f1d9cd">
          <polyline points={lobe} transform="translate(20 0)" />
          <polyline
            points={lobe}
            transform="translate(200 0)"
            fill={both ? undefined : "none"}
            strokeDasharray={both ? undefined : "5 5"}
          />
        </g>
        <g fontSize="16" fill="currentColor" textAnchor="middle">
          <text x="110" y="53">Front</text>
          <text x="290" y="53">{both ? "Back" : "Omitted"}</text>
          <text x="20" y="93" textAnchor="start">Start</text>
          <text x="200" y="93">Half orbit</text>
          <text x="380" y="93" textAnchor="end">One orbit</text>
        </g>
      </svg>
      <label className="flex min-h-11 cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          style={{ width: 20, height: 20 }}
          checked={both}
          onChange={(e) => setBoth(e.target.checked)}
        />
        Count drag on the back face
      </label>
      <label className="mt-2 block">
        <span className="flex flex-wrap justify-between gap-x-2 font-medium">
          Air density <span>{density.toFixed(1)} × 10⁻¹⁴ kg/m³</span>
        </span>
        <input
          type="range"
          min={1.5}
          max={4}
          step={0.1}
          value={density}
          aria-valuetext={`${density.toFixed(1)} times ten to the minus fourteen kilograms per cubic metre`}
          onChange={(e) => setDensity(e.target.valueAsNumber)}
        />
      </label>
      <div className="flex flex-wrap justify-between gap-x-3 font-medium">
        <span style={{ color: "#214eb0" }}>Light {signed(light)} J/kg</span>
        <span style={{ color: "#a24421" }}>Drag {signed(-drag)} J/kg</span>
      </div>
      <svg viewBox="0 0 400 74" className="w-full" aria-hidden="true">
        <path d="M20 29H380M200 5V48" stroke="#687485" />
        <path d={`M${x(low)} 29H${x(high)}`} stroke="currentColor" strokeWidth="6" />
        <circle cx={x(net)} cy="29" r="6" stroke="currentColor" strokeWidth="3" fill="white" />
        <g fill="currentColor" fontSize="16" textAnchor="middle">
          <text x="20" y="66" textAnchor="start">−40</text>
          <text x="200" y="66">0</text>
          <text x="380" y="66" textAnchor="end">+40 J/kg</text>
        </g>
      </svg>
      <output className="block">
        <strong>{verdict} · net {signed(net)} J/kg</strong>
        <br />
        With ±10% drag: {signed(low)} to {signed(high)} J/kg
      </output>
      <figcaption>
        Shading counts towards drag. Each peak is the full sail area. The dot
        marks net work per kilogram over one revolution; the bar shows the range
        if the drag loss alone varies by 10% either way. This is a stress test,
        not a confidence interval.
      </figcaption>
    </figure>
  );
}
