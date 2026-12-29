"use client";

import { useState } from "react";
import { spin } from "./torque";

const purple = "#8e4182";
const torque = "var(--blue)";
const max = spin(180, 5, false);
const impulseScale = 118 / -max.hx;
const torqueScale = 53 / -max.ty;
const number = (value: number) => Number(value.toFixed(1));

export default function Spin() {
  const [phase, setPhase] = useState(60);
  const [offset, setOffset] = useState(4);
  const [cut, setCut] = useState(false);
  const { x, y, force, tx, ty, hx, hy } = spin(phase, offset, cut);
  const turn = Math.atan2(-ty, tx) * 180 / Math.PI;
  const length = torqueScale * Math.hypot(tx, ty);
  const radius = -spin(180, offset, false).hx * impulseScale / 2;
  const tipX = 325 + hx * impulseScale, tipY = 95 - hy * impulseScale;
  const total = Math.hypot(hx, hy);
  return (
    <figure>
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <strong>{force ? "In sunlight" : "In shadow"} · {phase}°</strong>
        <label className="flex min-h-11 cursor-pointer items-center gap-2">
          <input type="checkbox" checked={cut} style={{ width: 20, height: 20 }}
            onChange={(e) => setCut(e.target.checked)} />
          Cut the light at 180°
        </label>
      </div>
      <svg viewBox="0 0 356 182" className="mx-auto w-full max-w-[36rem]" role="img"
        aria-label={`Oblique view of the spinning mirror. Offset in fixed axes: ${number(x)}, ${number(y)} centimetres. Torque components ${number(tx)}, ${number(ty)} micronewton metres. Accumulated angular impulse components ${number(hx)}, ${number(hy)} micronewton metre seconds.`}>
        <g textAnchor="middle" fill="currentColor">
          <text x="90" y="16">Spinning sail</text>
          <text x="266" y="16">Angular impulse</text>
        </g>
        <g transform="translate(90 95)">
          {/* Orthographic view: foreshorten the sheet's y axis. Its +z
              normal projects upward, so the mirror force projects down. */}
          <g transform="scale(1 .61)">
            <g transform={`rotate(${-phase})`}>
              <rect x="-54" y="-54" width="108" height="108" fill={force ? "#dce9f5" : "#b8c7d7"} stroke="var(--muted)" strokeWidth="1.6" />
              <path d="M-54-54L54 54M-54 54L54-54M0-54V54M-54 0H54" stroke="#899eb5" strokeWidth="1.3" />
              <path d="M54 0L54-54 0 0Z" fill="white" opacity=".42" />
              <path d="M54-54H41M54-54V-41" stroke="currentColor" strokeWidth="4" />
            </g>
            <circle r={8 * offset} fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="4 4" />
            <path d={`M0 0L${8 * x} ${-8 * y}`} stroke="currentColor" strokeWidth="3" />
            {length > 0 && (
              <g transform={`rotate(${turn})`} fill={torque}>
                <path d={`M0 0H${length}`} stroke={torque} strokeWidth="4" />
                <path d={`M${length} 0l-10 -7v14Z`} />
              </g>
            )}
          </g>
          <circle r="4" fill="currentColor" stroke="white" />
          <g transform={`translate(${8 * x} ${-8 * .61 * y})`}>
            {force > 0 && (
              <>
                <path d="M36 -40L0 0 -36 -40" fill="none" stroke="#9a6a16" strokeWidth="1.7" />
                <path d="M18-20l2-8 6 6ZM-26-29l8 2-6 6Z" fill="#9a6a16" />
                <path d="M-2 0V32H-6L0 44 6 32H2V0Z" fill={purple} stroke="white" strokeWidth=".8" />
              </>
            )}
            <circle r="4" fill="white" stroke={purple} strokeWidth="2.5" />
          </g>
        </g>
        <path d="M188 95H343M325 27V162" stroke="#96a8bf" />
        {offset > 0 && (
          <>
            <circle cx={325 - radius} cy="95" r={radius} stroke="var(--muted)" fill="none" strokeDasharray="3 4" />
            {phase > 0 && (phase === 360 && !cut ? (
              <circle cx={325 - radius} cy="95" r={radius} stroke={torque} strokeWidth="2.5" fill="none" />
            ) : (
              <path d={`M325 95A${radius} ${radius} 0 ${!cut && phase > 180 ? 1 : 0} 0 ${tipX} ${tipY}`}
                stroke={torque} strokeWidth="2.5" fill="none" />
            ))}
          </>
        )}
        <path d={`M325 95L${tipX} ${tipY}`} stroke="currentColor" strokeWidth="2" />
        <circle cx="325" cy="95" r="4" fill="white" stroke="currentColor" strokeWidth="2" />
        <circle cx={tipX} cy={tipY} r="4" fill={torque} stroke="white" />
        <g textAnchor="middle" fontSize="15">
          <text x="90" y="178"><tspan fill={purple}>Force</tspan><tspan fill="currentColor"> and </tspan><tspan fill={torque}>torque</tspan></text>
          <text x="266" y="178" fill="currentColor">{number(total)} µN·m·s</text>
        </g>
      </svg>
      <label className="mt-3 block">
        <span className="flex flex-wrap justify-between gap-x-2">
          <span>Spin angle: {phase}°</span><span>{number(phase / 6)} s into the turn</span>
        </span>
        <input type="range" min={0} max={360} value={phase} aria-label="Spin angle"
          aria-valuetext={`${phase} degrees. Force ${number(force)} micronewtons. Torque ${number(Math.hypot(tx, ty))} micronewton metres. Angular impulse ${number(total)} micronewton metre seconds.`}
          onChange={(e) => setPhase(e.target.valueAsNumber)} />
      </label>
      <label className="block">
        Distance from centre: {offset} cm
        <input type="range" min={0} max={5} value={offset} aria-valuetext={`${offset} centimetres`}
          onChange={(e) => setOffset(e.target.valueAsNumber)} />
      </label>
      <div className="flex flex-wrap justify-between gap-x-2">
        <strong style={{ color: purple }}>Force {number(force)} µN</strong>
        <strong style={{ color: torque }}>Torque {number(Math.hypot(tx, ty))} µN·m</strong>
      </div>
      <output className="block">
        {offset === 0 ? "The push goes through the centre. There’s no twist, even in sunlight."
          : !force ? "The push and twist have stopped. The angular impulse stays where it was at the cut."
          : phase === 360 ? "The blue dot is back at zero. The two halves cancel."
          : "The push stays perpendicular to the mirror. The blue torque arrow turns with the offset."}
      </output>
      <figcaption>
        The white dot marks where light pushes, with its offset enlarged. The gold rays show reflection.
        At right, look straight down on the sheet in axes that don’t spin. The blue dot adds up the torque
        over time. Its distance from the starting point measures the angular impulse. The dashed circle
        shows a full turn in steady light. Ideal 100 m² mirror at 35.26°, one turn per minute, axis held fixed.
        Only direct sunlight counts here.
      </figcaption>
    </figure>
  );
}
