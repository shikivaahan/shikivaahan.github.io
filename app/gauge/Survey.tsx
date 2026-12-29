"use client";

import { useMemo, useState } from "react";
import data from "../../public/gauge/curves.json";
import { wake } from "./wake";
import { surface, type Point, type Tap } from "./surface";

const blue = "var(--blue)",
  rust = "#a24421";

function Chart({
  lines,
  label,
  xTicks,
  yTicks,
  description,
  highlight,
}: {
  lines: Point[][];
  label: string;
  xTicks: number[];
  yTicks: number[];
  description: string;
  highlight?: Point[];
}) {
  const X = (x: number) => 54 + (392 * x) / xTicks[xTicks.length - 1];
  const Y = (y: number) =>
    205 - (186 * (y - yTicks[0])) / (yTicks[yTicks.length - 1] - yTicks[0]);
  const coords = (points: Point[]) =>
    points.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ");
  return (
    <svg
      viewBox="0 0 480 264"
      className="mx-auto my-3 block w-full max-w-xl"
      role="img"
      aria-label={description}
      fontSize="19"
      fill="currentColor"
    >
      {yTicks.map((y) => (
        <g key={y}>
          <text x="45" y={Y(y) + 5} textAnchor="end">
            {y}
          </text>
          <path
            d={`M54 ${Y(y)}h392`}
            stroke={
              y === (lines.length === 1 ? 1 : 0)
                ? "var(--muted)"
                : "var(--line)"
            }
          />
        </g>
      ))}
      {xTicks.map((x) => (
        <text key={x} x={X(x)} y="229" textAnchor="middle">
          {x}
        </text>
      ))}
      <text x="250" y="256" textAnchor="middle">
        {label}
      </text>
      {highlight && highlight.length === 4 && (
        <>
          <polyline points={coords([[0, lines[1][0][1]], lines[1][0]])}
            stroke={rust} strokeWidth="2" strokeDasharray="2 4" />
          <polygon points={coords(highlight)} fill={blue} fillOpacity=".18"
            stroke="currentColor" strokeWidth="1.6" />
        </>
      )}
      {lines.map((line, i) => (
        <g key={i} fill={i ? rust : blue}>
          <polyline
            points={coords(line)}
            fill="none"
            stroke={i ? rust : blue}
            strokeWidth="2"
            strokeDasharray={i ? "6 4" : undefined}
          />
          {line.map(([x, y], j) =>
            i ? (
              <rect
                key={j}
                x={X(x) - 3.5}
                y={Y(y) - 3.5}
                width="7"
                height="7"
              />
            ) : (
              <circle key={j} cx={X(x)} cy={Y(y)} r="3.8" />
            ),
          )}
        </g>
      ))}
      {highlight && highlight.length === 2 && (
        <polyline points={coords(highlight)} fill="none" stroke="currentColor" strokeWidth="4" />
      )}
      {highlight?.map(([x, y], i) => (
        <circle key={i} cx={X(x)} cy={Y(y)} r="7" fill="none" stroke="currentColor" strokeWidth="2" />
      ))}
    </svg>
  );
}

const measuredDrag = surface(data, data.measured, true).force;

function Profile({ model, ends, folded }: {
  model: ReturnType<typeof surface>;
  ends: Tap[];
  folded: boolean;
}) {
  const X = (p: Tap) => 24 + 432 * p.x;
  const Y = (p: Tap) => 64 - 432 * (folded ? Math.abs(p.y) : p.y);
  const coords = (points: Tap[]) => points.map(p => `${X(p)},${Y(p)}`).join(" ");
  const [a, b, c, d] = ends;
  return (
    <svg viewBox="0 0 480 126" className="mx-auto block w-full max-w-xl" role="img"
      aria-label={`Section to scale. Selected ${folded ? "strips" : "panel"} at ${ends.map(p => p.hole ?? "trailing edge").join(", ")}.`}
      fontSize="18" fill="currentColor">
      <text x="24" y="19">Nose</text>
      <text x="456" y="19" textAnchor="end">Trailing edge</text>
      <path d="M14 64H466" stroke="var(--muted)" strokeDasharray="4 4" />
      {(folded ? [1, -1] : [1]).map(side => (
        <g key={side} transform={side === 1 ? undefined : "translate(0 128) scale(1 -1)"}>
          <polyline points={coords(model.outline)} fill="none" stroke="var(--muted)" strokeWidth="1.5" />
          {folded && <polygon points={coords([a, b, d, c])} fill={blue} fillOpacity=".22" />}
          <polyline points={coords([a, b])} stroke={folded ? blue : "currentColor"} strokeWidth="5" />
          {folded && <polyline points={coords([c, d])} stroke={rust} strokeWidth="5" />}
        </g>
      ))}
      {model.taps.map(p => {
        const rear = folded ? p.x >= 0.303 : p.y >= 0;
        return <g key={p.hole} transform={`translate(${X(p)} ${64 - 432 * p.y})`}
          fill={rear ? rust : blue}>
          {rear ? <rect x="-3" y="-3" width="6" height="6" /> : <circle r="3.2" />}
          {ends.includes(p) && <circle r="6.5" stroke="currentColor" strokeWidth="2" fill="none" />}
        </g>;
      })}
      <text x="240" y="122" textAnchor="middle">{folded ? "Reflected strips" : "Clockwise contour"}</text>
    </svg>
  );
}

function Surface() {
  const [folded, setFolded] = useState(true);
  const [ideal, setIdeal] = useState(false);
  const [index, setIndex] = useState(0);
  const model = useMemo(() => surface(data, ideal ? data.ideal : data.measured, folded), [ideal, folded]);
  const { lines, force, pieces } = model;
  const piece = pieces[index];
  const names = piece.ends.map(p => p.hole ?? "edge");
  const selection = folded
    ? `Front ${names[0]}–${names[1]} · rear ${names[2]}–${names[3]}`
    : `${names[0]} to ${names[1]}`;
  return (
    <figure>
      <div className="flex flex-wrap gap-3">
        <label>
          Pressure data
          <select
            className="block"
            value={ideal ? "ideal" : "run"}
            onChange={(e) => setIdeal(e.target.value === "ideal")}
          >
            <option value="run">Tunnel readings</option>
            <option value="ideal">Inviscid control</option>
          </select>
        </label>
        <label>
          Reconstruction
          <select
            className="block"
            value={folded ? "fold" : "loop"}
            onChange={(e) => {
              setFolded(e.target.value === "fold");
              setIndex(0);
            }}
          >
            <option value="fold">Fold by thickness</option>
            <option value="loop">Keep both surfaces</option>
          </select>
        </label>
      </div>
      <div className="mt-4">
        Pressure coefficient ·{" "}
        <span style={{ color: blue }}>
          {folded ? "Front" : "Lower"} (solid)
        </span>{" "}
        ·{" "}
        <span style={{ color: rust }}>
          {folded ? "Rear" : "Upper"} (dashed)
        </span>
      </div>
      <Profile model={model} ends={piece.ends} folded={folded} />
      <Chart
        lines={lines}
        highlight={piece.highlight}
        yTicks={[-1, -0.5, 0, 0.5, 1]}
        xTicks={folded ? [0, 0.025, 0.05, 0.075] : [0, 0.25, 0.5, 0.75, 1]}
        label={folded ? "Half-thickness |y| / c" : "Chord position x / c"}
        description={
          folded
            ? "Front pressure exceeds rear near the axis but falls below it towards maximum thickness."
            : "Staggered upper and lower taps trace rapid acceleration at the nose and slower recovery aft."
        }
      />
      <label>
        {folded ? "Strip" : "Panel"} {index + 1} of {pieces.length} · {selection}
        <input type="range" min="0" max={pieces.length - 1} value={index}
          aria-valuetext={selection} onChange={e => setIndex(+e.target.value)} />
      </label>
      <output className="block">
        {folded ? "Twice the strip height × mean difference in Cp" : "Signed rise × mean Cp"}
        <br />
        {folded && "2 × "}{piece.width.toFixed(5)} × {piece.mean.toFixed(4)} = {piece.force.toFixed(5)}
      </output>
      <output className="font-semibold">
        Axial pressure coefficient: {force.toFixed(5)}
      </output>
      <figcaption>
        Dots and squares locate the taps. Rings pick out the readings in one term of the sum.{" "}
        {folded
          ? "Each strip counts twice. The dotted extension holds tap 1’s pressure to the unmeasured edge."
          : "Each straight panel counts once. Its change in height sets its weight, not its length on the chordwise plot. Both ends of the walk use tap 1’s pressure at the edge."}{" "}
        {ideal && "The exact inviscid drag is zero."}
      </figcaption>
    </figure>
  );
}

function Wake() {
  const [head, setHead] = useState(data.outer);
  const { ratio, drag } = wake(data, head);
  const r: Point[] = data.z.map((z, i) => [z, ratio[i]]);
  return (
    <figure>
      <label>
        Freestream reference
        <select
          className="block max-w-full"
          value={head}
          onChange={(e) => setHead(Number(e.target.value))}
        >
          <option value={data.outer}>Six outer tubes</option>
          <option value={Math.max(...data.head)}>Maximum head</option>
          <option value={data.upstream}>Upstream Pitot at 33° scale</option>
          <option value={data.matchPressure}>Match pressure drag</option>
          <option value={data.matchReport}>Match report total</option>
        </select>
      </label>
      <div className="mt-4">
        Speed ratio · reference head {head.toFixed(2)} mm
      </div>
      <Chart
        lines={[r]}
        xTicks={[0, 15, 30, 45, 60]}
        yTicks={[0.9, 0.95, 1, 1.05]}
        label="Across the rake (mm)"
        description={`Wake velocity relative to the chosen freestream falls to ${Math.min(...r.map((p) => p[1])).toFixed(3)} near 30 mm. Points above unity count against drag.`}
      />
      <output className="block font-semibold">
        Wake drag: {drag.toFixed(5)} · Residual:{" "}
        {(Math.round((drag - measuredDrag) * 1e5) / 1e5).toFixed(5)}
      </output>
      <figcaption>
        Unity marks undisturbed flow. The residual subtracts the folded tunnel
        pressure estimate. The last two choices solve for a reference to give a
        target force; neither is a measured calibration.
      </figcaption>
    </figure>
  );
}

export default function Survey({ wake = false }: { wake?: boolean }) {
  return wake ? <Wake /> : <Surface />;
}
