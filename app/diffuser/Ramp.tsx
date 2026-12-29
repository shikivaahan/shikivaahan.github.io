"use client";

import { useId, useRef, useState } from "react";
import { usePlayback } from "../usePlayback";
import { passage, section } from "./model";

function Slices({ ratio, volume }: { ratio: number; volume: number }) {
  const marks = [];
  const first = Math.floor(volume / 0.03);
  for (let i = first; ; i--) {
    const { x, height } = section(volume - i * 0.03, ratio);
    if (x > 3) break;
    marks.push(<path key={i} d={`M${20 + x * 100} 123v${-32 * height}`}
      stroke={i % 5 ? "var(--blue)" : "#983d17"} strokeWidth={i % 5 ? 1.6 : 4} />);
  }
  return marks;
}

export default function Ramp() {
  const id = useId();
  const ref = useRef<HTMLElement>(null);
  const [fixed, setFixed] = useState<'pressure' | 'flow'>('pressure');
  const [ratio, setRatio] = useState(2);
  const [loss, setLoss] = useState(0.15);
  const { playing, play, pause, progress, seek } = usePlayback(ref, 10);
  const s = passage(ratio, loss, fixed);
  const recovery = Math.round(s.recovery);
  const top = 123 - 32 * ratio;
  return <figure ref={ref} data-animation="diffuser-slices">
    <fieldset className="flex flex-wrap items-center gap-x-5" onChange={() => seek(0)}>
      <legend className="font-semibold">Hold constant</legend>
      <label className="flex min-h-11 items-center gap-2"><input type="radio" name={id} checked={fixed === 'pressure'} onChange={() => setFixed('pressure')} />Pressure difference · 240 Pa</label>
      <label className="flex min-h-11 items-center gap-2"><input type="radio" name={id} checked={fixed === 'flow'} onChange={() => setFixed('flow')} />Flow · 2 m³/s</label>
    </fieldset>
    <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
      <label>Exit / throat area <strong className="float-right">{ratio.toFixed(2)}</strong>
        <input type="range" min="1" max="2.5" step="0.05" value={ratio} onChange={e => { seek(0); setRatio(e.target.valueAsNumber); }} />
      </label>
      <label>Loss coefficient K <strong className="float-right">{loss.toFixed(2)}</strong>
        <input type="range" min="0" max="1" step="0.05" value={loss} onChange={e => { seek(0); setLoss(e.target.valueAsNumber); }} />
      </label>
    </div>
    <svg viewBox="0 0 340 163" className="mx-auto block w-full max-w-lg text-[14px]" role="img" fill="var(--ink)"
      aria-label={`Flow to the right. Throat speed ${s.throat.toFixed(1)} metres per second, exit speed ${s.exit.toFixed(1)} metres per second. Static pressure change ${recovery} pascals.`}>
      <text x="20" y="21">Throat · {s.throat.toFixed(1)} m/s</text>
      <text x="320" y="21" textAnchor="end">Exit · {s.exit.toFixed(1)} m/s</text>
      <path d="M120 28V85" stroke="var(--muted)" strokeDasharray="3 3" />
      <path d="M28 63H89l-8 -7m8 7l-8 7" fill="none" stroke="var(--ink)" strokeWidth="2" />
      <path d={`M20 91H120L320 ${top}V123H20Z`} fill="white" />
      <Slices ratio={ratio} volume={s.flow * progress / 4} />
      <path d={`M20 91H120L320 ${top}M20 123H320`} fill="none" stroke="var(--ink)" strokeWidth="3" />
      <text x="170" y="149" textAnchor="middle">Static pressure change: {recovery > 0 ? '+' : ''}{recovery} Pa</text>
    </svg>
    <div className="flex flex-wrap items-center justify-between gap-x-4">
      <button type="button" className="font-semibold text-[var(--blue)] underline underline-offset-4" onClick={playing ? pause : play}>{playing ? 'Pause' : progress === 1 ? 'Replay' : 'Play flow'}</button>
      <span>{Math.round(progress * 250)} ms</span>
      <strong>{s.flow.toFixed(2)} m³/s · {s.mass.toFixed(2)} kg/s</strong>
    </div>
    <div role="status">Inlet total pressure minus exit static pressure: {s.pressure.toFixed(1)} Pa.</div>
    <figcaption>Side view, height exaggerated. Each pair of neighbouring marks encloses 30 litres. Every fifth mark is heavier to help you follow it. One second of playback shows 25 milliseconds of steady flow. Changing a setting starts a new experiment at rest on the screen.</figcaption>
  </figure>;
}
