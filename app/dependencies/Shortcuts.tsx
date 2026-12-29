"use client";

import { useState } from "react";
import { direct, reduced, routes } from "./model";

const full = routes(direct);
const short = routes(reduced);
const names = [...full.keys()];

// Pack each distance group in the order of its opposite endpoints to avoid
// unnecessary crossings. Each dot has a corresponding dot across the page.
function column(paths: typeof full, other: typeof full) {
  const positions = new Map<string, number>();
  const groups = [];
  let y = 12;
  for (let hops = 1; hops <= 6; hops++) {
    const members = names.filter(name => paths.get(name)!.length === hops + 1)
      .sort((a, b) => other.get(a)!.length - other.get(b)!.length);
    groups.push({ hops, count: members.length, centre: y + 3.5 * (members.length - 1) });
    for (const name of members) {
      positions.set(name, y);
      y += 7;
    }
    y += 14;
  }
  return { positions, groups };
}
const left = column(full, short);
const right = column(short, full);
const height = 332;
const highlight = "#923a1a";

function Groups({ side }: { side: typeof left }) {
  return <div className="relative text-[14px]">
    {side.groups.map(({ hops, count, centre }) => (
      <div className="absolute flex justify-between w-full -translate-y-1/2" style={{ top: `${100 * centre / height}%` }} key={hops}>
        <span>{hops} {hops === 1 ? "link" : "links"}</span><strong>{count}</strong>
      </div>
    ))}
  </div>;
}

export default function Shortcuts() {
  const [target, setTarget] = useState("optionE");
  const before = full.get(target)!;
  const after = short.get(target)!;
  return (
    <figure>
      <label className="flex flex-wrap gap-x-3 gap-y-1 items-center">
        <strong>Trace a path from parseBExp to</strong>
        <select value={target} onChange={e => setTarget(e.target.value)}>
          {names.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <div className="flex justify-between mt-5"><strong>Original</strong><strong>Reduced</strong></div>
      <div className="grid grid-cols-[4.5rem_1fr_4.5rem] gap-x-3 mb-3" aria-hidden="true">
        <Groups side={left} />
        <svg width="100%" height={height} className="overflow-visible">
          {names.map(name => (
            <line key={name} x1="0" x2="100%" y1={left.positions.get(name)} y2={right.positions.get(name)} stroke="var(--muted)" opacity="0.45" />
          ))}
          {names.map(name => (
            <g key={name} fill="var(--blue)">
              <circle cx="0" cy={left.positions.get(name)} r="2.6" />
              <circle cx="100%" cy={right.positions.get(name)} r="2.6" />
            </g>
          ))}
          <line x1="0" x2="100%" y1={left.positions.get(target)} y2={right.positions.get(target)} stroke={highlight} strokeWidth="3" />
          <circle cx="0" cy={left.positions.get(target)} r="5" stroke="white" fill={highlight} />
          <circle cx="100%" cy={right.positions.get(target)} r="5" stroke="white" fill={highlight} />
        </svg>
        <Groups side={right} />
      </div>
      <div role="status">
        <strong style={{ color: highlight }}>{target}</strong> is still reachable. {before.length === after.length ? `The shortest path still takes ${after.length - 1} ${after.length === 2 ? "link" : "links"}.` : `The shortest path grows from ${before.length - 1} to ${after.length - 1} links.`}
        <div className="mt-2"><strong>Original:</strong> {before.join(" → ")}</div>
        <div><strong>Reduced:</strong> {after.join(" → ")}</div>
      </div>
      <figcaption>
        Each line tracks one of the same 35 prerequisites. The counts group them by the fewest links needed to reach them. Try token, then parseAtomicExp. Paths use abbreviated task names and show one route when several tie.
      </figcaption>
    </figure>
  );
}
