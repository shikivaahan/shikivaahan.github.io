"use client";

import { type PointerEvent, useMemo, useState } from "react";
import { entry, exit, lap, rad } from "./lap";

const gain = "var(--blue)";
const loss = "#a24421";
const thrust = "#8e4182";
const radius = 90;
const limb = radius * Math.sin(entry * rad);
const chordX = 108 + radius * Math.cos(entry * rad);

function point(deg: number) {
  return `${108 + radius * Math.cos(deg * rad)} ${111 - radius * Math.sin(deg * rad)}`;
}

function signed(value: number) {
  const n = Math.round(Math.abs(value));
  return n ? `${value > 0 ? "+" : "−"}${n}` : "0";
}

function ink(change: number) {
  return change > 0 ? gain : change < 0 ? loss : "var(--muted)";
}

function y(work: number) {
  return 86 - work * 0.058;
}

function trace(start: number, end: number, work: (phase: number) => number) {
  const n = Math.ceil((end - start) / 3);
  return Array.from({ length: n + 1 }, (_, i) => {
    const angle = start + (end - start) * i / n;
    return `${angle.toFixed(2)},${y(work(angle)).toFixed(2)}`;
  }).join(" ");
}

// Some browsers ignore touch-action on an SVG child and cancel the
// pointer as soon as a finger moves. Reserve only the orbit, not the
// whole diagram: a swipe starting on Earth should still scroll the page.
function reserveOrbit(ring: SVGCircleElement | null) {
  if (!ring) return;
  function start(event: TouchEvent) {
    if (event.touches.length === 1 && event.cancelable) event.preventDefault();
  }
  ring.addEventListener("touchstart", start, { passive: false });
  return () => ring.removeEventListener("touchstart", start);
}

export default function Shadow() {
  const [shadow, setShadow] = useState(false);
  const [tilt, setTilt] = useState(30);
  const [phase, setPhase] = useState(0);
  const model = useMemo(() => lap(tilt, shadow), [tilt, shadow]);
  const now = model.at(phase);
  const end = model.at(360);
  const status = now.dark
    ? "In shadow: no push"
    : Math.abs(now.projection) < 1e-10
      ? "Sideways push: no work"
      : now.power > 0
        ? "Light adds energy"
        : "Light takes energy away";
  const length = 48 * Math.cos(tilt * rad) ** 2;
  const projection = length * now.projection;
  const paths = useMemo(() => model.arcs.map(({ start, end, change }) => ({
    start, change, points: trace(start, end, model.work),
    orbit: `M${point(start)} A90 90 0 0 0 ${point(end)}`,
  })), [model]);
  const comparison = useMemo(() => shadow && trace(entry, 360, model.full), [model, shadow]);

  function moveAroundOrbit(event: PointerEvent<SVGCircleElement>) {
    const ring = event.currentTarget;
    if (!event.isPrimary) return;
    if (event.type === "pointerdown") ring.setPointerCapture(event.pointerId);
    else if (!ring.hasPointerCapture(event.pointerId)) return;
    const box = ring.getBoundingClientRect();
    const dx = event.clientX - box.left - box.width / 2;
    const dy = box.top + box.height / 2 - event.clientY;
    if (Math.hypot(dx, dy) < box.width / 8) return;
    const angle = Math.atan2(dy, dx) / rad;
    // Leave a small landing zone at noon so a finger can finish a lap.
    if (Math.abs(angle) < 3) setPhase(phase > 180 ? 360 : 0);
    else setPhase(Math.round(angle < 0 ? angle + 360 : angle));
  }

  return (
    <figure>
      <div className="flex flex-wrap justify-between gap-2">
        <label className="flex flex-wrap items-center gap-2">
          Light
          <select
            value={shadow ? "shadow" : "full"}
            onChange={(e) => setShadow(e.target.value === "shadow")}
          >
            <option value="full">Always on</option>
            <option value="shadow">Earth’s shadow</option>
          </select>
        </label>
        <label className="flex flex-wrap items-center gap-2">
          Mirror
          <select value={tilt} onChange={(e) => setTilt(Number(e.target.value))}>
            <option value="30">+30° tilt</option>
            <option value="0">Face on</option>
            <option value="-30">−30° tilt</option>
          </select>
        </label>
      </div>
      <svg className="mx-auto my-2 w-full max-w-[34rem]" viewBox="0 0 360 222" role="img"
        aria-label={`Counterclockwise from noon on the right. Motion at ${phase}° from noon. ${
          now.dark ? "Earth blocks the light" : `Light pushes left${tilt ? (tilt > 0 ? " and up" : " and down") : ""}`
        }. ${status}.`}>
        {shadow && <rect y={111 - limb} width="108" height={2 * limb} fill="#d2dce7" />}
        <g stroke="#ad781d" fill="none">
          {[-2,-1,0,1,2].map((i) => (
            <path key={i} opacity=".52" d={`M222 ${111 + i * 31}H${shadow ? 108 : 0} M213 ${107 + i * 31}l-7 4 7 4`} />
          ))}
          <path d="M341 34H246l9-5m-9 5 9 5" strokeWidth="2" />
        </g>
        <circle cx="108" cy="111" r={limb} fill="#b9ccdf" />
        <path d={`M108 ${111 - limb}a${limb} ${limb} 0 0 1 0 ${2 * limb}`} fill="#dae6ef" />
        <g stroke="#839ebd" strokeWidth=".7" opacity=".62" fill="none">
          <ellipse cx="108" cy="111" rx={limb * 0.66} ry={limb} />
          <path d={`M108 ${111 - limb}v${2 * limb}M${108 - limb * Math.sqrt(.75)} ${111 - limb / 2}h${limb * Math.sqrt(3)}m0 ${limb}h${-limb * Math.sqrt(3)}`} />
        </g>
        <text x="138" y="117" textAnchor="middle" fill="currentColor">Earth</text>
        {paths.map(({ start, orbit, change }) => (
          <path key={start} d={orbit} fill="none" stroke={ink(change)}
            strokeDasharray={change ? undefined : "4 4"} strokeWidth={change ? 4 : 2} />
        ))}
        {shadow && (
          <g fill="currentColor">
            <path d={`M${chordX} ${111 - limb}v${2 * limb}m-5-10 5 10 5-10`} fill="none" stroke="currentColor" strokeWidth="2" />
            <text x={chordX - 24} y="19">P</text>
            <text x={chordX - 24} y="214">Q</text>
          </g>
        )}
        <g transform={`translate(${point(phase)})`}>
          <circle r="9" fill="white" stroke="currentColor" strokeWidth="1.5" />
          <path d="M0 -7V7" transform={`rotate(${tilt})`} stroke={now.dark ? "var(--muted)" : thrust} strokeWidth="3" />
          <path d="M10 -1.5H25V-5L35 0 25 5V1.5H10Z" transform={`rotate(${-90 - phase})`} fill="currentColor" stroke="white" strokeWidth=".7" />
        </g>
        <g textAnchor="middle" fill="currentColor">
          <text x="293" y="21">Sunlight</text>
          <text x="293" y="193">Velocity</text>
          <text x="293" y="214" fill={thrust}>{now.dark ? "No push" : "Push"}</text>
        </g>
        <g transform="translate(293 111)">
          <g transform={`rotate(${tilt})`}>
            <path d="M0 -36V36" stroke="#71869c" strokeWidth="8" />
            <path d="M2 -36V36" stroke="white" strokeWidth="2" />
          </g>
          <g transform={`rotate(${-90 - phase})`}>
            <path d="M-50 0H54" stroke="var(--muted)" strokeDasharray="2 3" />
            <path d="M0 -2H48V-7L61 0 48 7V2H0Z" fill="currentColor" />
            {!now.dark && (
              <>
                <path d={`M${projection} 0v${-length * Math.cos((phase + tilt) * rad)}`} stroke={thrust} strokeDasharray="3 2" />
                <circle cx={projection} r="4" fill={ink(now.power)} stroke="white" />
              </>
            )}
          </g>
          {!now.dark && (
            <path d={`M0 -2H${length - 10}V-7L${length} 0 ${length - 10} 7V2H0Z`}
              fill={thrust} stroke="white" transform={`rotate(${180 + tilt})`} />
          )}
          <circle r="3" fill="currentColor" />
        </g>
        <circle cx="108" cy="111" r={radius} fill="none" stroke="transparent" strokeWidth="40"
          ref={reserveOrbit} className="cursor-grab touch-none active:cursor-grabbing"
          onPointerDown={moveAroundOrbit} onPointerMove={moveAroundOrbit} />
      </svg>
      <div className="flex flex-wrap justify-between gap-x-2">
        <span>From noon: {phase}°</span>
        <strong>{status}</strong>
      </div>
      <div className="flex flex-wrap justify-between gap-x-2">
        <span>Work so far: {signed(now.work)} J/kg</span>
        <span>Power: {Number(now.power.toFixed(3))} W/kg</span>
      </div>
      <svg className="w-full" viewBox="-6 0 372 137" role="img"
        aria-label={`Work accumulated from noon. ${signed(now.work)} joules per kilogram so far. ${shadow ? `Flat from ${entry.toFixed(1)} to ${exit.toFixed(1)} degrees. Dashed curve shows uninterrupted light.` : 'The curve returns to zero.'}`}>
        {shadow && <rect x={entry} y="6" width={exit - entry} height="111" fill="#d2dce7" />}
        <path d="M0 86H360" stroke="var(--muted)" />
        <path d="M0 28H360" stroke="#b2c1d4" strokeDasharray="2 3" />
        <g fill="var(--muted)" fontSize="14">
          <text x="1" y="23">1,000 J/kg</text>
          <text x="1" y="107">0</text>
          {shadow && (
            <g textAnchor="middle" fill="currentColor">
              <text x={entry} y="112">P</text>
              <text x={exit} y="112">Q</text>
            </g>
          )}
          <text x="0" y="130">0°</text>
          <text x="180" y="130" textAnchor="middle">180°</text>
          <text x="360" y="130" textAnchor="end">360°</text>
        </g>
        {comparison && <polyline points={comparison} stroke="var(--muted)" strokeDasharray="4 3" fill="none" strokeWidth="1.5" />}
        {paths.map(({ start, points, change }) => (
          <polyline key={start} points={points} fill="none" stroke={ink(change)} strokeWidth="2.7" />
        ))}
        <path d={`M${phase} 6V113`} stroke="currentColor" />
        <circle cx={phase} cy={y(now.work)} r="4.5" stroke="white" strokeWidth="1.5" fill="currentColor" />
      </svg>
      <input type="range" aria-label="Position from noon"
        aria-valuetext={`${phase} degrees. ${status}. Work ${signed(now.work)} joules per kilogram. Impulse ${now.impulse.toFixed(3)} newton seconds per kilogram.`}
        min={0} max={360} value={phase} onChange={(e) => setPhase(e.currentTarget.valueAsNumber)} />
      <div className="flex flex-wrap justify-between gap-x-2">
        <span>Time in light: {(now.litSeconds / 60).toFixed(1)} min</span>
        <span>Impulse so far: {now.impulse.toFixed(3)} N·s/kg</span>
      </div>
      <div className="mt-3 border-t border-[var(--line)] pt-3" aria-live="polite">
        <strong>Work over a whole orbit · J/kg</strong>
        <div className="my-1 flex flex-wrap justify-between gap-x-3">
          <span style={{ color: gain }}>Gains {signed(model.gains)}</span>
          <span style={{ color: loss }}>Losses {signed(model.losses)}</span>
          <strong>Net {signed(end.work)}</strong>
        </div>
        {shadow
          ? `The missing push from P to Q would have done ${signed(model.omitted)} J/kg of work. The sail gets ${end.impulse.toFixed(3)} N·s/kg of impulse, ${((1 - (exit - entry) / 360) * 100).toFixed(1)}% of the full-light value.`
          : `After a full lap the sail has received ${end.impulse.toFixed(3)} N·s/kg of impulse but kept none of the energy.`}
      </div>
      <figcaption>
        The mirror at right keeps its tilt. Compare arrow directions, not lengths. The dotted guide projects the purple push onto the line of motion.
        Blue sections add energy; brown sections take it away.{" "}
        {shadow
          ? "The dashed arc gives a flat stretch on the graph. The dashed curve shows what full light would have done. P to Q measures displacement, not the flight path."
          : "Turn on Earth’s shadow to see what happens when the push stops for part of the lap."}{" "}
        Perfect mirror, 10 m²/kg, prescribed 700 km circle, no drag. Totals rounded independently.
      </figcaption>
    </figure>
  );
}
