"use client";

import { useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import css from "./recurrence.module.css";
import { routes } from "./routes";

function number(value: number) {
  return String(Number(value.toFixed(4))).replace("-", "−");
}

function signed(n: number) {
  return (n > 0 ? "+" : "") + number(n);
}

const part = (t: number, from: number, to: number) => Math.max(0, Math.min(1, (t - from) / (to - from)));

function Arrow({ from, to, y, solid = true }: { from: number; to: number; y: number; solid?: boolean }) {
  const length = 40 * Math.abs(to - from);
  const tip = Math.min(7, length);
  return (
    <g transform={`translate(${180 + 40 * from} ${y}) scale(${Math.sign(to - from)} 1)`} fill="currentColor">
      <line x2={length - tip / 2} stroke="currentColor" strokeWidth="3"
        strokeDasharray={solid ? undefined : "4 3"} />
      <path transform={`translate(${length} 0)`} d={`M0 0L-${tip} -5V5Z`} />
    </g>
  );
}

// Each leg is a quadratic Bézier. Sample the same curve for the travelling sign.
type Point = [number, number];
function Leg({ start, bend, end, progress, sign, color }: {
  start: Point; bend: Point; end: Point; progress: number; sign: number; color: string;
}) {
  const t = progress, s = 1 - t;
  const at = (i: number) => s*s*start[i] + 2*s*t*bend[i] + t*t*end[i];
  return <g color={color}>
    <path d={`M${start} Q${bend} ${end}`} stroke="var(--line)" strokeWidth="4" fill="none" />
    <path d={`M${start} Q${bend} ${end}`} pathLength="1" stroke="currentColor" strokeWidth="3"
      strokeDasharray={`${t} 1`} fill="none" />
    {t > 0 && t < 1 && <g className={css.traveller} transform={`translate(${at(0)} ${at(1)})`}>
      <circle r="10" fill="currentColor" />
      <text y="5" fill="white" fontWeight="bold">{sign > 0 ? "+" : sign < 0 ? "−" : "0"}</text>
    </g>}
  </g>;
}

export function Transport({ clock, name, max, value, description }: {
  clock: ReturnType<typeof usePlayback>; name: string; max: number; value: string; description: string;
}) {
  const action = clock.playing ? "Pause" : clock.progress === 1 ? "Replay" : clock.progress === 0 ? "Play" : "Resume";
  return <div className={css.transport}>
    <button type="button" aria-label={`${action} ${name}`} onClick={clock.playing ? clock.pause : clock.play}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d={clock.playing ? "M3 2H7V14H3ZM9 2H13V14H9Z" : "M3 1L15 8L3 15Z"}/>
      </svg>{action}
    </button>
    <input type="range" min="0" max={max} value={Math.round(clock.progress * max)}
      aria-label={name} aria-valuetext={description} onChange={e => clock.seek(+e.target.value / max)} />
    <span>{value}</span>
  </div>;
}

export default function Routes() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 10, { poster: 1 });
  const [x, setX] = useState(0.75);
  const [h, setH] = useState(1);
  const { via, direct, net, allowance } = routes(x, h);
  const third = 5 * x * h / 3;
  const t = clock.progress;
  const split = part(t, .06, .34), arrive = part(t, .37, .61);
  const add = part(t, .62, .79), forget = part(t, .81, .97);
  const stage = t < .34 ? "Split" : t < .61 ? "Multiply" : t < .81 ? "Combine" : "Forget";
  const end = via + direct * add;
  const ghost = via - direct * forget;
  const through = "var(--blue)", held = "var(--copper)";
  return (
    <figure ref={figure} data-animation="roundoff-routes" className={css.sheet}>
      <div className={css.controls}>
        <label>Position x = {number(x)}
          <input type="range" min="-1" max="1" step="0.0625" value={x}
            onChange={e => setX(+e.target.value)} />
        </label>
        <label>Error at degree two
          <select value={h} onChange={e => setH(+e.target.value)}>
            <option value={1}>Positive</option><option value={-1}>Negative</option>
          </select>
        </label>
      </div>
      <svg className={css.graph} viewBox="0 0 360 316" textAnchor="middle" aria-hidden="true" fill="currentColor">
        <Leg start={[34,100]} bend={[94,38]} end={[180,38]} progress={split} sign={third} color={through}/>
        <Leg start={[180,38]} bend={[266,38]} end={[326,100]} progress={arrive} sign={via} color={through}/>
        <Leg start={[34,100]} bend={[94,162]} end={[180,162]} progress={split} sign={h} color={held}/>
        <Leg start={[180,162]} bend={[266,162]} end={[326,100]} progress={arrive} sign={direct} color={held}/>
        <text x="180" y="16">Degree 3</text>
        <text x="75" y="33" fill={through}>× {number(5*x/3)}</text>
        <text x="285" y="33" fill={through}>× {number(7*x/4)}</text>
        <text x="75" y="175" fill={held}>Keep h</text>
        <text x="285" y="175" fill={held}>× −0.75</text>
        <text x="180" y="188">Degree 2 saved</text>
        <g fill="var(--wash)">
          <rect x="145" width="70" y="25" height="26" />
          <rect x="157" width="46" y="149" height="26" />
        </g>
        <g fontWeight="600">
          <text x="180" y="43" fill={through}>{split === 1 ? signed(third) : "A₃h"}</text>
          <text x="180" y="167" fill={held}>{split === 1 ? signed(h) : "h"}</text>
          <circle cx="34" cy="100" r="19" />
          <text x="34" y="105" fill="white">{signed(h)}</text>
          <circle cx="326" cy="100" r="19" fill="var(--wash)" stroke="currentColor" strokeWidth="2"/>
          <text x="326" y="105" fontSize="18">+</text>
        </g>
        <text x="34" y="68">P₂</text><text x="326" y="68">P₄</text>
        <g fontSize="18" fontWeight="600">
          <text x="180" y="91" fill={through}>{arrive === 1 ? signed(via) : "A₄ A₃ h"}</text>
          <text x="180" y="119" fill={held}>{arrive === 1 ? signed(direct) : "−d₄ h"}</text>
        </g>
        <path d="M180 205V285M20 285H340" stroke="var(--muted)" />
        {[-4,-2,0,2,4].map(i => <text key={i} x={180+40*i} y="305">{number(i)}</text>)}
        <g color={through}><Arrow from={0} to={via * arrive} y={219} /></g>
        {arrive === 1 && <>
          <path d={`M${180+40*via} 219v33`} stroke="var(--muted)" strokeDasharray="2 2" />
          <g color={held}><Arrow from={via} to={end} y={252}/></g>
          <g color="var(--muted)"><Arrow from={via} to={ghost} y={252} solid={false}/></g>
          <path d={`M${180+40*end} 252v33`} stroke="currentColor" />
          <circle cx={180+40*end} cy="285" r="4"/>
          {forget > 0 && <path d={`M${180+40*ghost} 252v33`} stroke="var(--muted)" strokeDasharray="3 2"/>}
        </>}
      </svg>
      <Transport clock={clock} max={100} name="Error propagation" description={stage} value={stage} />
      <div className={css.results} aria-live={clock.playing ? "off" : "polite"} aria-atomic="true">
        <strong>{add === 1 ? `Net: ${number(via)} ${direct < 0 ? "−" : "+"} 0.75 ≈ ${number(net)}` :
          arrive === 1 ? `Through degree three: ${signed(via)}` : "One error takes both paths."}</strong>
        <span>{forget === 1 ? `Separate allowances: ${number(Math.abs(via))} + 0.75 ≈ ${number(allowance)}` :
          add === 1 ? "What if the two copies could have different signs?" : "Which signs will reach degree four?"}</span>
      </div>
      <figcaption>
        In units of |h|. Blue goes through degree three. Brown takes the saved value
        and subtracts three quarters of it. The dashed extension reverses just that
        contribution, as if the saved copy had the opposite sign. Switch the sign of h:
        can you make the two arrows point the same way?
      </figcaption>
    </figure>
  );
}
