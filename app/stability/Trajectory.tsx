import { distance, tail } from "../models";
import { contour, verticalLaunch } from "./region";

export const lastStep = 500;
const rust = "#a24421";
const blue = "var(--blue)";
const launch = 3; // mm per model unit
const peak = distance(99);
const total = tail(0);
const frames = Array.from({ length: lastStep + 1 }, (_, k) => {
  const { x, y } = verticalLaunch(k);
  const d = distance(k);
  const cost = tail(k);
  return {
    x: 4 * launch * x, y: 60 * launch * y, d, cost,
    distanceY: 116 - 110 * d / peak,
    costY: 116 - 110 * cost / total,
    barY: 116 - 110 * (d / peak) ** 2,
  };
});
const path = frames.map(({ x, y }) => `${x.toFixed(2)},${-y.toFixed(2)}`).join(" ");
const distances = frames.map(({ distanceY }, i) => `${i},${distanceY.toFixed(2)}`).join(" ");
const costs = frames.map(({ costY }, i) => `${i},${costY.toFixed(2)}`).join(" ");
const bars = frames.map(({ barY }, i) => `M${i} 116V${barY.toFixed(2)}h1V116Z`).join("");

export function Trajectory({ k }: { k: number }) {
  const { x, y, d, cost, distanceY, costY } = frames[k];
  const { width, tilt, height } = contour(cost);
  const mm = d * launch;
  return (
    <>
      <div className="flex flex-wrap justify-between gap-x-3 font-medium">
        <span style={{ color: blue }}>Distance · {d.toFixed(2)}×</span>
        <span>{mm.toFixed(2)} mm · {mm > 100 ? "outside stop" : "inside stop"}</span>
      </div>
      <svg viewBox="0 0 540 250" className="my-2 w-full" role="img"
        aria-label={`Position in millimetres: horizontal ${(x / 4).toFixed(2)}, vertical ${(y / 60).toFixed(3)}. The dot lies on the current equal-cost contour.`}>
        <g transform="translate(40 212)" fontSize="20" fill="var(--muted)">
          <path d="M0 -180H480 M0 -120H480 M0 -60H480 M120 -180V0 M240 -180V0 M360 -180V0 M480 -180V0" stroke="var(--line)" />
          <svg x="0" y="-200" width="480" height="200" viewBox="0 -200 480 200" overflow="hidden">
            <circle r="1" transform={`matrix(${12 * width} ${-180 * tilt} 0 ${-180 * height} 0 0)`}
              fill={rust} fillOpacity="0.12" stroke={rust} strokeWidth="2" vectorEffect="non-scaling-stroke" />
            <ellipse rx="400" ry="6000" fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeDasharray="7 5" />
          </svg>
          <path d="M0 -193V0H480" stroke="var(--muted)" fill="none" />
          {[1, 2, 3].map(n => <text key={n} x="-12" y={6 - n * 60} textAnchor="end">{n}</text>)}
          {[0, 30, 60, 90, 120].map(n => <text key={n} x={4 * n} y="26" textAnchor="middle">{n}</text>)}
          <text x="390" y="-171" textAnchor="end" fill="var(--ink)">100 mm stop</text>
          <polyline points={path} fill="none" stroke={blue} strokeWidth="3.5" />
          <circle cy="-180" r="5" fill="white" stroke={blue} strokeWidth="2" />
          <circle cx={x} cy={-y} r="8" fill={blue} stroke="white" strokeWidth="2.5" />
        </g>
      </svg>
      <div className="flex flex-wrap justify-between gap-x-3 font-medium" style={{ color: rust }}>
        <span>Remaining · {(100 * cost / total).toFixed(3)}%</span>
        <span>Next loss · {(d * d).toFixed(2)} units²</span>
      </div>
      <svg viewBox="-8 0 517 125" className="my-2 w-full" role="img"
        aria-label="Distance peaks at 99 while the remaining sum decreases throughout. Shaded bars start at the selected tick.">
        <path d={bars} fill="var(--line)" />
        <svg x={k} width={lastStep + 1 - k} height="125" overflow="hidden">
          <path d={bars} transform={`translate(${-k} 0)`} fill={rust} fillOpacity="0.65" />
        </svg>
        <path d="M0 116H501" stroke="var(--muted)" />
        <polyline points={distances} stroke={blue} strokeWidth="2.5" fill="none" />
        <polyline points={costs} stroke={rust} strokeDasharray="7 4" strokeWidth="3" fill="none" />
        <path d={`M${k} 5V116`} stroke="var(--ink)" strokeWidth="2" />
        <circle cx={k} cy={distanceY} r="5" fill={blue} />
        <circle cx={k} cy={costY} r="5" stroke={rust} fill="white" strokeWidth="2.5" />
      </svg>
    </>
  );
}
