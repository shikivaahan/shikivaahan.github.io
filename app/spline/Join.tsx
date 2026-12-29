"use client";

import { useState } from "react";
import { pieces } from "./model";

const knots = [0, 1, 2];
const number = (n: number) => (Math.abs(n) < 1e-12 ? 0 : n).toFixed(2).replace("-", "−");

function Plot({ height, zoom, method }: {
  height: number;
  zoom: boolean;
  method: "original" | "natural";
}) {
  const y = [0, height, 0];
  const curve = pieces(knots, y, method);
  const incoming = curve[0].endSlope, outgoing = curve[1].b;
  const scale = zoom ? 1080 : 135;
  const top = zoom ? 114 : 196 - scale * height;
  const title = method === "original" ? "Original recurrence" : "Natural spline";
  const slopes = `Left ${number(incoming)}, right ${number(outgoing)}`;
  // Exact cubic Bézier controls: at thirds in x, on the endpoint tangents.
  const paths = curve.map(({ b, endSlope }, i) => {
    const start = top + scale * (height - y[i]);
    const end = top + scale * (height - y[i + 1]);
    return `C${scale * (i - 2/3)} ${start - scale * b/3} ${scale * (i - 1/3)} ${end + scale * endSlope/3} ${scale * i} ${end}`;
  });
  return (
    <div className="min-w-0 text-center">
      <strong>{title}</strong>
      <svg viewBox="-155 0 310 222" className="w-full overflow-hidden" role="img" aria-label={`${title}. ${zoom ? 'Eightfold magnification.' : ''} Slopes: ${slopes}.`}>
        <path d={`M0 0V222 M-155 ${top}h310`} stroke="var(--line)" strokeDasharray="4 5" />
        {!zoom && <path d="M-150 196H150" stroke="var(--muted)" />}
        <path d={`M${-scale} ${top + height * scale} ${paths.join(' ')}`} fill="none" stroke="var(--blue)" strokeWidth="4" />
        <path d={`M-55 ${top + 55 * incoming} L0 ${top} L55 ${top - 55 * outgoing}`} fill="none" stroke="#a24421" strokeWidth="3" strokeDasharray="7 3" />
        {!zoom && [-135, 135].map(x => <circle key={x} cx={x} cy="196" r="5" fill="var(--ink)" />)}
        <circle cy={top} r="6" stroke="var(--ink)" strokeWidth="3" fill="white" />
      </svg>
      <div>{slopes}</div>
      <strong style={{ color: '#a24421' }}>Slope jump {number(outgoing - incoming)}</strong>
    </div>
  );
}

export default function Join() {
  const [height, setHeight] = useState(1);
  const [zoom, setZoom] = useState(false);
  return (
    <figure>
      <div className="grid grid-cols-2 gap-3" aria-live="polite">
        <Plot height={height} zoom={zoom} method="original" />
        <Plot height={height} zoom={zoom} method="natural" />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-6">
        <label className="grow basis-48">
          Middle height <strong>{number(height)}</strong>
          <input type="range" min="0" max="1" step="0.05" value={height} onChange={e => setHeight(e.target.valueAsNumber)} />
        </label>
        <label className="flex min-h-11 items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={zoom} onChange={e => setZoom(e.target.checked)} />
          Enlarge the join 8×
        </label>
      </div>
      <figcaption>The dashed brown strokes follow the two tangents to the blue curve. Lower the middle point until the three points lie on a line. Then raise it a little and enlarge the join. Both axes enlarge together.</figcaption>
    </figure>
  );
}
